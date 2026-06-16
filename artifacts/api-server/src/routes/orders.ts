import { Router, IRouter } from "express";
import { db, ordersTable, customersTable, designsTable, measurementsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { logger } from "../lib/logger";
import {
  ListOrdersQueryParams,
  CreateOrderBody,
  GetOrderParams,
  DeleteOrderParams,
  UpdateOrderStatusParams,
  UpdateOrderStatusBody,
  NotifyCustomerParams,
} from "@workspace/api-zod";
import { toMeasurementResponse } from "./customers";

const router: IRouter = Router();

async function buildOrderResponse(order: typeof ordersTable.$inferSelect) {
  const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, order.customerId));
  let designName: string | null = null;
  if (order.designId) {
    const [design] = await db.select().from(designsTable).where(eq(designsTable.id, order.designId));
    designName = design?.name ?? null;
  }
  return {
    id: order.id,
    customerId: order.customerId,
    customerName: customer?.name ?? "Unknown",
    designId: order.designId,
    designName,
    measurementId: order.measurementId,
    status: order.status,
    totalBill: Number(order.totalBill),
    advancePaid: Number(order.advancePaid),
    balanceDue: Number(order.balanceDue),
    deliveryDate: order.deliveryDate,
    notes: order.notes,
    createdAt: order.createdAt.toISOString(),
  };
}

router.get("/orders", requireAuth, async (req, res): Promise<void> => {
  const query = ListOrdersQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let orders;
  if (query.data.status) {
    orders = await db.select().from(ordersTable)
      .where(eq(ordersTable.status, query.data.status))
      .orderBy(desc(ordersTable.createdAt));
  } else if (query.data.customerId) {
    orders = await db.select().from(ordersTable)
      .where(eq(ordersTable.customerId, query.data.customerId))
      .orderBy(desc(ordersTable.createdAt));
  } else {
    orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
  }

  const results = await Promise.all(orders.map(buildOrderResponse));
  res.json(results);
});

router.post("/orders", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const total = parsed.data.totalBill;
  const advance = parsed.data.advancePaid;
  const balance = total - advance;

  const insertData: typeof ordersTable.$inferInsert = {
    customerId: parsed.data.customerId,
    designId: parsed.data.designId,
    measurementId: parsed.data.measurementId,
    totalBill: String(total),
    advancePaid: String(advance),
    balanceDue: String(balance),
    deliveryDate: parsed.data.deliveryDate,
    notes: parsed.data.notes,
    status: "Pending",
  };
  const [order] = await db.insert(ordersTable).values(insertData).returning();

  await db.update(customersTable).set({ isReturning: true }).where(eq(customersTable.id, parsed.data.customerId));

  const response = await buildOrderResponse(order);

  // Auto WhatsApp notification on order placement
  try {
    await sendWhatsAppNotification(order.customerId, order.id, "Pending");
  } catch (err) {
    logger.warn({ err }, "WhatsApp notification failed on order creation");
  }

  res.status(201).json(response);
});

router.get("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, order.customerId));
  let designName: string | null = null;
  let designImageUrl: string | null = null;
  if (order.designId) {
    const [design] = await db.select().from(designsTable).where(eq(designsTable.id, order.designId));
    designName = design?.name ?? null;
    designImageUrl = design?.imageUrl ?? null;
  }

  let measurement = null;
  if (order.measurementId) {
    const [m] = await db.select().from(measurementsTable).where(eq(measurementsTable.id, order.measurementId));
    if (m) measurement = toMeasurementResponse(m);
  }

  res.json({
    id: order.id,
    customerId: order.customerId,
    customerName: customer?.name ?? "Unknown",
    customerWhatsapp: customer?.whatsappNumber ?? null,
    designId: order.designId,
    designName,
    designImageUrl,
    measurementId: order.measurementId,
    measurement,
    status: order.status,
    totalBill: Number(order.totalBill),
    advancePaid: Number(order.advancePaid),
    balanceDue: Number(order.balanceDue),
    deliveryDate: order.deliveryDate,
    notes: order.notes,
    createdAt: order.createdAt.toISOString(),
  });
});

router.delete("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db.delete(ordersTable).where(eq(ordersTable.id, params.data.id)).returning();
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/orders/:id/status", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateOrderStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateOrderStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db.update(ordersTable)
    .set({ status: parsed.data.status })
    .where(eq(ordersTable.id, params.data.id))
    .returning();

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  if (parsed.data.status === "Ready") {
    try {
      await sendWhatsAppNotification(order.customerId, order.id, "Ready");
    } catch (err) {
      logger.warn({ err }, "WhatsApp notification failed on status update");
    }
  }

  const response = await buildOrderResponse(order);
  res.json(response);
});

router.post("/orders/:id/notify", requireAuth, async (req, res): Promise<void> => {
  const params = NotifyCustomerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  try {
    await sendWhatsAppNotification(order.customerId, order.id, order.status);
    res.json({ success: true, message: "WhatsApp notification sent successfully" });
  } catch (err) {
    logger.error({ err }, "Failed to send WhatsApp notification");
    res.json({ success: false, message: "WhatsApp not configured — add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM to enable notifications" });
  }
});

async function sendWhatsAppNotification(customerId: number, orderId: number, status: string) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;

  if (!accountSid || !authToken || !from) {
    throw new Error("Twilio not configured");
  }

  const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, customerId));
  if (!customer) throw new Error("Customer not found");

  let message = "";
  if (status === "Pending") {
    message = `Dear ${customer.name}, your order #${orderId} has been placed at our boutique. We will keep you updated. Thank you for choosing us!`;
  } else if (status === "Ready") {
    message = `Dear ${customer.name}, great news! Your order #${orderId} is ready for pickup. Please visit us at your convenience. Thank you!`;
  } else {
    message = `Dear ${customer.name}, your order #${orderId} status has been updated to: ${status}.`;
  }

  const to = `whatsapp:${customer.whatsappNumber}`;
  const twilioFrom = from.startsWith("whatsapp:") ? from : `whatsapp:${from}`;

  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
    method: "POST",
    headers: {
      "Authorization": `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ From: twilioFrom, To: to, Body: message }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Twilio error: ${err}`);
  }
}

export default router;

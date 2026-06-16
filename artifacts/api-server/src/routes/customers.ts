import { Router, IRouter } from "express";
import { db, customersTable, measurementsTable, ordersTable } from "@workspace/db";
import { eq, ilike, or, count } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import {
  ListCustomersQueryParams,
  CreateCustomerBody,
  GetCustomerParams,
  UpdateCustomerParams,
  UpdateCustomerBody,
  DeleteCustomerParams,
  LookupCustomerQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/customers", requireAuth, async (req, res): Promise<void> => {
  const query = ListCustomersQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let customers;
  if (query.data.search) {
    const term = `%${query.data.search}%`;
    customers = await db.select().from(customersTable)
      .where(or(ilike(customersTable.name, term), ilike(customersTable.whatsappNumber, term)))
      .orderBy(customersTable.createdAt);
  } else {
    customers = await db.select().from(customersTable).orderBy(customersTable.createdAt);
  }

  const orderCounts = await db
    .select({ customerId: ordersTable.customerId, cnt: count() })
    .from(ordersTable)
    .groupBy(ordersTable.customerId);

  const countMap = new Map(orderCounts.map(r => [r.customerId, Number(r.cnt)]));

  res.json(customers.map(c => ({
    ...c,
    orderCount: countMap.get(c.id) ?? 0,
  })));
});

router.get("/customers/lookup", requireAuth, async (req, res): Promise<void> => {
  const query = LookupCustomerQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const [customer] = await db.select().from(customersTable)
    .where(eq(customersTable.whatsappNumber, query.data.whatsapp));
  if (!customer) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }

  const measurements = await db.select().from(measurementsTable)
    .where(eq(measurementsTable.customerId, customer.id))
    .orderBy(measurementsTable.createdAt);

  res.json({ ...customer, measurements: measurements.map(toMeasurementResponse) });
});

router.post("/customers", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateCustomerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(customersTable)
    .where(eq(customersTable.whatsappNumber, parsed.data.whatsappNumber));

  const [customer] = await db.insert(customersTable).values({
    name: parsed.data.name,
    whatsappNumber: parsed.data.whatsappNumber,
    email: parsed.data.email ?? null,
    notes: parsed.data.notes ?? null,
    isReturning: !!existing,
  }).returning();

  res.status(201).json(customer);
});

router.get("/customers/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetCustomerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, params.data.id));
  if (!customer) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }

  const measurements = await db.select().from(measurementsTable)
    .where(eq(measurementsTable.customerId, customer.id))
    .orderBy(measurementsTable.createdAt);

  res.json({ ...customer, measurements: measurements.map(toMeasurementResponse) });
});

router.put("/customers/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateCustomerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateCustomerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [customer] = await db.update(customersTable)
    .set({ name: parsed.data.name, whatsappNumber: parsed.data.whatsappNumber, email: parsed.data.email ?? null, notes: parsed.data.notes ?? null })
    .where(eq(customersTable.id, params.data.id))
    .returning();

  if (!customer) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }

  res.json(customer);
});

router.delete("/customers/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteCustomerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [customer] = await db.delete(customersTable).where(eq(customersTable.id, params.data.id)).returning();
  if (!customer) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }

  res.sendStatus(204);
});

function toMeasurementResponse(m: typeof measurementsTable.$inferSelect) {
  return {
    id: m.id,
    customerId: m.customerId,
    patternStyle: m.patternStyle,
    bust: m.bust != null ? Number(m.bust) : null,
    waist: m.waist != null ? Number(m.waist) : null,
    hip: m.hip != null ? Number(m.hip) : null,
    shoulder: m.shoulder != null ? Number(m.shoulder) : null,
    sleeveLength: m.sleeveLength != null ? Number(m.sleeveLength) : null,
    armhole: m.armhole != null ? Number(m.armhole) : null,
    apexPoint: m.apexPoint != null ? Number(m.apexPoint) : null,
    apexToApex: m.apexToApex != null ? Number(m.apexToApex) : null,
    frontNeckDepth: m.frontNeckDepth != null ? Number(m.frontNeckDepth) : null,
    backNeckDepth: m.backNeckDepth != null ? Number(m.backNeckDepth) : null,
    frontLength: m.frontLength != null ? Number(m.frontLength) : null,
    backLength: m.backLength != null ? Number(m.backLength) : null,
    notes: m.notes,
    createdAt: m.createdAt.toISOString(),
  };
}

export { toMeasurementResponse };
export default router;

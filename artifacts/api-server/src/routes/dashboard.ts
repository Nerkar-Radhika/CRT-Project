import { Router, IRouter } from "express";
import { db, ordersTable, customersTable, designsTable } from "@workspace/db";
import { eq, count, sum, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dashboard/summary", requireAuth, async (_req, res): Promise<void> => {
  const [orderStats] = await db.select({
    total: count(),
    totalRevenue: sum(ordersTable.totalBill),
    collectedRevenue: sum(ordersTable.advancePaid),
    pendingRevenue: sum(ordersTable.balanceDue),
  }).from(ordersTable);

  const statusCounts = await db.select({
    status: ordersTable.status,
    cnt: count(),
  }).from(ordersTable).groupBy(ordersTable.status);

  const statusMap = new Map(statusCounts.map(r => [r.status, Number(r.cnt)]));

  const [{ cnt: totalCustomers }] = await db.select({ cnt: count() }).from(customersTable);
  const [{ cnt: totalDesigns }] = await db.select({ cnt: count() }).from(designsTable);

  res.json({
    totalOrders: Number(orderStats?.total ?? 0),
    pendingOrders: statusMap.get("Pending") ?? 0,
    inProgressOrders: statusMap.get("InProgress") ?? 0,
    readyOrders: statusMap.get("Ready") ?? 0,
    deliveredOrders: statusMap.get("Delivered") ?? 0,
    totalRevenue: Number(orderStats?.totalRevenue ?? 0),
    collectedRevenue: Number(orderStats?.collectedRevenue ?? 0),
    pendingRevenue: Number(orderStats?.pendingRevenue ?? 0),
    totalCustomers: Number(totalCustomers),
    totalDesigns: Number(totalDesigns),
  });
});

router.get("/dashboard/monthly-revenue", requireAuth, async (_req, res): Promise<void> => {
  const orders = await db.select({
    createdAt: ordersTable.createdAt,
    totalBill: ordersTable.totalBill,
  }).from(ordersTable);

  const monthlyMap = new Map<string, { revenue: number; orders: number }>();

  for (const order of orders) {
    const d = new Date(order.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const existing = monthlyMap.get(key) ?? { revenue: 0, orders: 0 };
    monthlyMap.set(key, {
      revenue: existing.revenue + Number(order.totalBill),
      orders: existing.orders + 1,
    });
  }

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const sorted = Array.from(monthlyMap.entries()).sort((a, b) => a[0].localeCompare(b[0])).slice(-12);

  res.json(sorted.map(([key, val]) => {
    const [year, month] = key.split("-");
    return {
      month: `${months[parseInt(month) - 1]} ${year}`,
      revenue: val.revenue,
      orders: val.orders,
    };
  }));
});

router.get("/dashboard/recent-orders", requireAuth, async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(10);

  const results = await Promise.all(orders.map(async (order) => {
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
  }));

  res.json(results);
});

export default router;

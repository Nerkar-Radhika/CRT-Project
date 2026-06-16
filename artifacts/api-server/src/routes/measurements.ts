import { Router, IRouter } from "express";
import { db, measurementsTable, customersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import {
  ListMeasurementsParams,
  CreateMeasurementParams,
  CreateMeasurementBody,
  UpdateMeasurementParams,
  UpdateMeasurementBody,
} from "@workspace/api-zod";
import { toMeasurementResponse } from "./customers";

const router: IRouter = Router();

router.get("/customers/:id/measurements", requireAuth, async (req, res): Promise<void> => {
  const params = ListMeasurementsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const measurements = await db.select().from(measurementsTable)
    .where(eq(measurementsTable.customerId, params.data.id))
    .orderBy(measurementsTable.createdAt);

  res.json(measurements.map(toMeasurementResponse));
});

router.post("/customers/:id/measurements", requireAuth, async (req, res): Promise<void> => {
  const params = CreateMeasurementParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreateMeasurementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, params.data.id));
  if (!customer) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }

  const [m] = await db.insert(measurementsTable).values({
    customerId: params.data.id,
    patternStyle: parsed.data.patternStyle,
    bust: parsed.data.bust != null ? String(parsed.data.bust) : null,
    waist: parsed.data.waist != null ? String(parsed.data.waist) : null,
    hip: parsed.data.hip != null ? String(parsed.data.hip) : null,
    shoulder: parsed.data.shoulder != null ? String(parsed.data.shoulder) : null,
    sleeveLength: parsed.data.sleeveLength != null ? String(parsed.data.sleeveLength) : null,
    armhole: parsed.data.armhole != null ? String(parsed.data.armhole) : null,
    apexPoint: parsed.data.apexPoint != null ? String(parsed.data.apexPoint) : null,
    apexToApex: parsed.data.apexToApex != null ? String(parsed.data.apexToApex) : null,
    frontNeckDepth: parsed.data.frontNeckDepth != null ? String(parsed.data.frontNeckDepth) : null,
    backNeckDepth: parsed.data.backNeckDepth != null ? String(parsed.data.backNeckDepth) : null,
    frontLength: parsed.data.frontLength != null ? String(parsed.data.frontLength) : null,
    backLength: parsed.data.backLength != null ? String(parsed.data.backLength) : null,
    notes: parsed.data.notes ?? null,
  }).returning();

  await db.update(customersTable).set({ isReturning: true }).where(eq(customersTable.id, params.data.id));

  res.status(201).json(toMeasurementResponse(m));
});

router.put("/customers/:id/measurements/:measurementId", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateMeasurementParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateMeasurementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [m] = await db.update(measurementsTable).set({
    patternStyle: parsed.data.patternStyle,
    bust: parsed.data.bust != null ? String(parsed.data.bust) : null,
    waist: parsed.data.waist != null ? String(parsed.data.waist) : null,
    hip: parsed.data.hip != null ? String(parsed.data.hip) : null,
    shoulder: parsed.data.shoulder != null ? String(parsed.data.shoulder) : null,
    sleeveLength: parsed.data.sleeveLength != null ? String(parsed.data.sleeveLength) : null,
    armhole: parsed.data.armhole != null ? String(parsed.data.armhole) : null,
    apexPoint: parsed.data.apexPoint != null ? String(parsed.data.apexPoint) : null,
    apexToApex: parsed.data.apexToApex != null ? String(parsed.data.apexToApex) : null,
    frontNeckDepth: parsed.data.frontNeckDepth != null ? String(parsed.data.frontNeckDepth) : null,
    backNeckDepth: parsed.data.backNeckDepth != null ? String(parsed.data.backNeckDepth) : null,
    frontLength: parsed.data.frontLength != null ? String(parsed.data.frontLength) : null,
    backLength: parsed.data.backLength != null ? String(parsed.data.backLength) : null,
    notes: parsed.data.notes ?? null,
  }).where(eq(measurementsTable.id, params.data.measurementId)).returning();

  if (!m) {
    res.status(404).json({ error: "Measurement not found" });
    return;
  }

  res.json(toMeasurementResponse(m));
});

export default router;

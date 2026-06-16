import { pgTable, serial, integer, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { customersTable } from "./customers";

export const measurementsTable = pgTable("measurements", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull().references(() => customersTable.id, { onDelete: "cascade" }),
  patternStyle: text("pattern_style").notNull().default("KatoriCut"),
  bust: numeric("bust", { precision: 5, scale: 2 }),
  waist: numeric("waist", { precision: 5, scale: 2 }),
  hip: numeric("hip", { precision: 5, scale: 2 }),
  shoulder: numeric("shoulder", { precision: 5, scale: 2 }),
  sleeveLength: numeric("sleeve_length", { precision: 5, scale: 2 }),
  armhole: numeric("armhole", { precision: 5, scale: 2 }),
  apexPoint: numeric("apex_point", { precision: 5, scale: 2 }),
  apexToApex: numeric("apex_to_apex", { precision: 5, scale: 2 }),
  frontNeckDepth: numeric("front_neck_depth", { precision: 5, scale: 2 }),
  backNeckDepth: numeric("back_neck_depth", { precision: 5, scale: 2 }),
  frontLength: numeric("front_length", { precision: 5, scale: 2 }),
  backLength: numeric("back_length", { precision: 5, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMeasurementSchema = createInsertSchema(measurementsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMeasurement = z.infer<typeof insertMeasurementSchema>;
export type Measurement = typeof measurementsTable.$inferSelect;

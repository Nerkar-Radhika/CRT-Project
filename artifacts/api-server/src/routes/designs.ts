import { Router, IRouter } from "express";
import { db, designsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import {
  CreateDesignBody,
  GetDesignParams,
  UpdateDesignParams,
  UpdateDesignBody,
  DeleteDesignParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/designs", requireAuth, async (_req, res): Promise<void> => {
  const designs = await db.select().from(designsTable).orderBy(designsTable.createdAt);
  res.json(designs.map(toDesignResponse));
});

router.post("/designs", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateDesignBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [design] = await db.insert(designsTable).values({
    name: parsed.data.name,
    description: parsed.data.description ?? null,
    imageUrl: parsed.data.imageUrl ?? null,
    patternStyle: parsed.data.patternStyle ?? null,
    fabricType: parsed.data.fabricType ?? null,
    priceEstimate: parsed.data.priceEstimate != null ? String(parsed.data.priceEstimate) : null,
  }).returning();

  res.status(201).json(toDesignResponse(design));
});

router.get("/designs/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetDesignParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [design] = await db.select().from(designsTable).where(eq(designsTable.id, params.data.id));
  if (!design) {
    res.status(404).json({ error: "Design not found" });
    return;
  }

  res.json(toDesignResponse(design));
});

router.put("/designs/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateDesignParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateDesignBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [design] = await db.update(designsTable).set({
    name: parsed.data.name,
    description: parsed.data.description ?? null,
    imageUrl: parsed.data.imageUrl ?? null,
    patternStyle: parsed.data.patternStyle ?? null,
    fabricType: parsed.data.fabricType ?? null,
    priceEstimate: parsed.data.priceEstimate != null ? String(parsed.data.priceEstimate) : null,
  }).where(eq(designsTable.id, params.data.id)).returning();

  if (!design) {
    res.status(404).json({ error: "Design not found" });
    return;
  }

  res.json(toDesignResponse(design));
});

router.delete("/designs/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteDesignParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [design] = await db.delete(designsTable).where(eq(designsTable.id, params.data.id)).returning();
  if (!design) {
    res.status(404).json({ error: "Design not found" });
    return;
  }

  res.sendStatus(204);
});

function toDesignResponse(d: typeof designsTable.$inferSelect) {
  return {
    id: d.id,
    name: d.name,
    description: d.description,
    imageUrl: d.imageUrl,
    patternStyle: d.patternStyle,
    fabricType: d.fabricType,
    priceEstimate: d.priceEstimate != null ? Number(d.priceEstimate) : null,
    createdAt: d.createdAt.toISOString(),
  };
}

export default router;

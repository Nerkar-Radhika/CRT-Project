import { Router, IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, ownersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { signToken, requireAuth } from "../middlewares/auth";
import { LoginBody, RegisterBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { username, password, shopName } = parsed.data;

  const [existing] = await db.select().from(ownersTable).where(eq(ownersTable.username, username));
  if (existing) {
    res.status(409).json({ error: "Username already taken" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [owner] = await db.insert(ownersTable).values({ username, passwordHash, shopName }).returning();

  const token = signToken({ ownerId: owner.id, username: owner.username });
  res.status(201).json({
    token,
    owner: { id: owner.id, username: owner.username, shopName: owner.shopName },
  });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { username, password } = parsed.data;

  const [owner] = await db.select().from(ownersTable).where(eq(ownersTable.username, username));
  if (!owner) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const valid = await bcrypt.compare(password, owner.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = signToken({ ownerId: owner.id, username: owner.username });
  res.json({
    token,
    owner: { id: owner.id, username: owner.username, shopName: owner.shopName },
  });
});

router.get("/auth/me", requireAuth, async (req, res): Promise<void> => {
  const [owner] = await db.select().from(ownersTable).where(eq(ownersTable.id, req.owner!.ownerId));
  if (!owner) {
    res.status(404).json({ error: "Owner not found" });
    return;
  }
  res.json({ id: owner.id, username: owner.username, shopName: owner.shopName });
});

export default router;

import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { ApiError, asyncHandler } from "../middleware/error.js";

export const entriesRouter = Router();
entriesRouter.use(requireAuth);

const upsertSchema = z.object({
  mood: z.number().int().min(1).max(7),
  intensity: z.number().int().min(1).max(10).default(5),
  note: z.string().max(5000).optional().nullable(),
  tags: z.array(z.string().max(40)).max(30).default([]),
  sleepHours: z.number().min(0).max(24).optional().nullable(),
  weather: z.string().max(20).optional().nullable(),
  loggedAt: z.string().datetime().optional(),
});

entriesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const range = z.coerce.number().int().min(1).max(730).default(90).parse(req.query.days ?? 90);
    const since = new Date();
    since.setDate(since.getDate() - range);
    const entries = await prisma.moodEntry.findMany({
      where: { userId: req.userId, loggedAt: { gte: since } },
      orderBy: { loggedAt: "desc" },
    });
    res.json({ entries });
  }),
);

entriesRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = upsertSchema.parse(req.body);
    const entry = await prisma.moodEntry.create({
      data: {
        userId: req.userId as string,
        mood: data.mood,
        intensity: data.intensity,
        note: data.note ?? null,
        tags: data.tags,
        sleepHours: data.sleepHours ?? null,
        weather: data.weather ?? null,
        loggedAt: data.loggedAt ? new Date(data.loggedAt) : new Date(),
      },
    });
    res.status(201).json({ entry });
  }),
);

entriesRouter.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const data = upsertSchema.partial().parse(req.body);
    const existing = await prisma.moodEntry.findFirst({
      where: { id: String(req.params.id), userId: req.userId },
    });
    if (!existing) throw new ApiError(404, "Entry not found");
    const entry = await prisma.moodEntry.update({
      where: { id: existing.id },
      data: {
        ...data,
        note: data.note === undefined ? undefined : data.note ?? null,
        sleepHours: data.sleepHours === undefined ? undefined : data.sleepHours ?? null,
        weather: data.weather === undefined ? undefined : data.weather ?? null,
        loggedAt: data.loggedAt ? new Date(data.loggedAt) : undefined,
      },
    });
    res.json({ entry });
  }),
);

entriesRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const existing = await prisma.moodEntry.findFirst({
      where: { id: String(req.params.id), userId: req.userId },
    });
    if (!existing) throw new ApiError(404, "Entry not found");
    await prisma.moodEntry.delete({ where: { id: existing.id } });
    res.json({ ok: true });
  }),
);

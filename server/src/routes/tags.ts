import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { ApiError, asyncHandler } from "../middleware/error.js";

export const tagsRouter = Router();
tagsRouter.use(requireAuth);

const tagSchema = z.object({
  label: z.string().min(1).max(40),
  category: z.enum(["activity", "sleep", "social", "diet", "health", "other"]).default("activity"),
  color: z.string().max(20).default("violet"),
});

tagsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const tags = await prisma.tag.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "asc" },
    });
    res.json({ tags });
  }),
);

tagsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = tagSchema.parse(req.body);
    const tag = await prisma.tag.create({
      data: { ...data, userId: req.userId as string },
    });
    res.status(201).json({ tag });
  }),
);

tagsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const existing = await prisma.tag.findFirst({
      where: { id: String(req.params.id), userId: req.userId },
    });
    if (!existing) throw new ApiError(404, "Tag not found");
    await prisma.tag.delete({ where: { id: existing.id } });
    res.json({ ok: true });
  }),
);

import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { ApiError, asyncHandler } from "../middleware/error.js";

export const profileRouter = Router();
profileRouter.use(requireAuth);

const profileSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  onboarded: z.boolean().optional(),
  goals: z.array(z.string().max(60)).max(12).optional(),
  reminderFrequency: z.enum(["off", "daily", "twice_daily", "weekly"]).optional(),
  reminderTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional(),
  preferredScale: z.union([z.literal(5), z.literal(7)]).optional(),
  weeklyDigest: z.boolean().optional(),
});

profileRouter.patch(
  "/",
  asyncHandler(async (req, res) => {
    const data = profileSchema.parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.userId },
      data,
    });
    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        onboarded: user.onboarded,
        mfaEnabled: user.totpEnabled,
        goals: user.goals,
        reminderFrequency: user.reminderFrequency,
        reminderTime: user.reminderTime,
        preferredScale: user.preferredScale,
        weeklyDigest: user.weeklyDigest,
      },
    });
  }),
);

profileRouter.delete(
  "/",
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) throw new ApiError(404, "User not found");
    await prisma.user.delete({ where: { id: user.id } });
    res.json({ ok: true });
  }),
);

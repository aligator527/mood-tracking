import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/error.js";
import { computeCorrelations, computeInsights } from "../lib/insights.js";

export const insightsRouter = Router();
insightsRouter.use(requireAuth);

insightsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const days = z.coerce.number().int().min(7).max(365).default(90).parse(req.query.days ?? 90);
    const since = new Date();
    since.setDate(since.getDate() - days);
    const entries = await prisma.moodEntry.findMany({
      where: { userId: req.userId, loggedAt: { gte: since } },
      orderBy: { loggedAt: "asc" },
    });

    const insights = computeInsights(entries);
    const correlations = computeCorrelations(entries);

    const moods = entries.map((e) => e.mood);
    const average = moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : 0;

    // Current logging streak (consecutive days up to today with at least one entry)
    const days_with_entries = new Set(
      entries.map((e) => new Date(e.loggedAt).toISOString().slice(0, 10)),
    );
    let streak = 0;
    const cursor = new Date();
    while (days_with_entries.has(cursor.toISOString().slice(0, 10))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    res.json({
      insights,
      correlations,
      summary: {
        totalEntries: entries.length,
        average: Number(average.toFixed(2)),
        streak,
        activeDays: days_with_entries.size,
      },
    });
  }),
);

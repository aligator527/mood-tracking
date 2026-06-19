import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/error.js";

export const exportRouter = Router();
exportRouter.use(requireAuth);

function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "id,loggedAt,mood,intensity,sleepHours,weather,tags,note\n";
  const headers = ["id", "loggedAt", "mood", "intensity", "sleepHours", "weather", "tags", "note"];
  const escape = (val: unknown): string => {
    if (val == null) return "";
    const str = Array.isArray(val) ? val.join("; ") : String(val);
    if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
  };
  const lines = rows.map((row) => headers.map((h) => escape(row[h])).join(","));
  return [headers.join(","), ...lines].join("\n");
}

exportRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const format = z.enum(["json", "csv"]).default("json").parse(req.query.format ?? "json");
    const entries = await prisma.moodEntry.findMany({
      where: { userId: req.userId },
      orderBy: { loggedAt: "desc" },
    });

    const rows = entries.map((e) => ({
      id: e.id,
      loggedAt: e.loggedAt.toISOString(),
      mood: e.mood,
      intensity: e.intensity,
      sleepHours: e.sleepHours,
      weather: e.weather,
      tags: e.tags,
      note: e.note,
    }));

    const stamp = new Date().toISOString().slice(0, 10);
    if (format === "csv") {
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="aura-mood-${stamp}.csv"`);
      res.send(toCsv(rows));
      return;
    }

    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Disposition", `attachment; filename="aura-mood-${stamp}.json"`);
    res.send(JSON.stringify({ exportedAt: new Date().toISOString(), entries: rows }, null, 2));
  }),
);

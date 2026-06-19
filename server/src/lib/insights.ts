import type { MoodEntry } from "@prisma/client";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export interface Insight {
  id: string;
  kind: "positive" | "neutral" | "warning";
  title: string;
  detail: string;
}

export interface Correlation {
  label: string;
  coefficient: number; // -1..1 (Pearson)
  strength: "strong" | "moderate" | "weak" | "none";
  direction: "positive" | "negative";
  sample: number;
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

// Pearson correlation coefficient
export function pearson(xs: number[], ys: number[]): number {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return 0;
  const mx = mean(xs);
  const my = mean(ys);
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < n; i++) {
    const a = xs[i] - mx;
    const b = ys[i] - my;
    num += a * b;
    dx += a * a;
    dy += b * b;
  }
  const denom = Math.sqrt(dx * dy);
  if (denom === 0) return 0;
  return num / denom;
}

function classify(coefficient: number): Pick<Correlation, "strength" | "direction"> {
  const abs = Math.abs(coefficient);
  const strength = abs >= 0.6 ? "strong" : abs >= 0.35 ? "moderate" : abs >= 0.15 ? "weak" : "none";
  return { strength, direction: coefficient >= 0 ? "positive" : "negative" };
}

/**
 * Lightweight on-device pattern detection (no heavy ML deps):
 * day-of-week effects, sleep & weather correlations, tag impact, trend & streaks.
 */
export function computeInsights(entries: MoodEntry[]): Insight[] {
  const insights: Insight[] = [];
  if (entries.length < 3) {
    insights.push({
      id: "warmup",
      kind: "neutral",
      title: "Keep checking in",
      detail: "Log a few more days and we'll surface patterns about what lifts and lowers your mood.",
    });
    return insights;
  }

  const moods = entries.map((e) => e.mood);
  const overall = mean(moods);

  // Day-of-week effect
  const byDay = new Map<number, number[]>();
  for (const e of entries) {
    const d = new Date(e.loggedAt).getDay();
    byDay.set(d, [...(byDay.get(d) ?? []), e.mood]);
  }
  let bestDay = -1;
  let bestAvg = -Infinity;
  let worstDay = -1;
  let worstAvg = Infinity;
  for (const [day, vals] of byDay) {
    if (vals.length < 2) continue;
    const avg = mean(vals);
    if (avg > bestAvg) {
      bestAvg = avg;
      bestDay = day;
    }
    if (avg < worstAvg) {
      worstAvg = avg;
      worstDay = day;
    }
  }
  if (bestDay >= 0 && worstDay >= 0 && bestDay !== worstDay) {
    insights.push({
      id: "dow",
      kind: "positive",
      title: `${DAY_NAMES[bestDay]}s tend to be your brightest`,
      detail: `Your mood averages highest on ${DAY_NAMES[bestDay]}s and dips on ${DAY_NAMES[worstDay]}s. Plan something restorative for ${DAY_NAMES[worstDay]}s.`,
    });
  }

  // Sleep correlation
  const sleepPairs = entries.filter((e) => e.sleepHours != null);
  if (sleepPairs.length >= 4) {
    const r = pearson(
      sleepPairs.map((e) => e.sleepHours as number),
      sleepPairs.map((e) => e.mood),
    );
    if (Math.abs(r) >= 0.35) {
      insights.push({
        id: "sleep",
        kind: r > 0 ? "positive" : "warning",
        title: r > 0 ? "Sleep is fueling your mood" : "Short sleep is dragging you down",
        detail:
          r > 0
            ? "Nights with more sleep line up with noticeably better days. Protect your bedtime."
            : "Lower-sleep nights track with lower moods. A consistent wind-down routine could help.",
      });
    }
  }

  // Tag impact: compare average mood on days with a tag vs without
  const tagCounts = new Map<string, number[]>();
  const allMoodsWithoutTag = new Map<string, number[]>();
  const allTags = new Set<string>();
  for (const e of entries) for (const t of e.tags) allTags.add(t);
  for (const tag of allTags) {
    const withTag: number[] = [];
    const without: number[] = [];
    for (const e of entries) {
      if (e.tags.includes(tag)) withTag.push(e.mood);
      else without.push(e.mood);
    }
    if (withTag.length >= 3) {
      tagCounts.set(tag, withTag);
      allMoodsWithoutTag.set(tag, without);
    }
  }
  let topTag: string | null = null;
  let topDelta = 0;
  let lowTag: string | null = null;
  let lowDelta = 0;
  for (const [tag, withTag] of tagCounts) {
    const without = allMoodsWithoutTag.get(tag) ?? [];
    const delta = mean(withTag) - (without.length ? mean(without) : overall);
    if (delta > topDelta) {
      topDelta = delta;
      topTag = tag;
    }
    if (delta < lowDelta) {
      lowDelta = delta;
      lowTag = tag;
    }
  }
  if (topTag && topDelta >= 0.4) {
    insights.push({
      id: "tag-up",
      kind: "positive",
      title: `"${topTag}" lifts you up`,
      detail: `Days tagged "${topTag}" average ${topDelta.toFixed(1)} points higher. Worth doing more of it.`,
    });
  }
  if (lowTag && lowDelta <= -0.4) {
    insights.push({
      id: "tag-down",
      kind: "warning",
      title: `"${lowTag}" weighs on you`,
      detail: `Days tagged "${lowTag}" run ${Math.abs(lowDelta).toFixed(1)} points lower than usual. Notice how it affects you.`,
    });
  }

  // Recent trend (last 7 vs previous 7)
  const sorted = [...entries].sort((a, b) => +new Date(a.loggedAt) - +new Date(b.loggedAt));
  if (sorted.length >= 8) {
    const recent = sorted.slice(-7).map((e) => e.mood);
    const prev = sorted.slice(-14, -7).map((e) => e.mood);
    const delta = mean(recent) - mean(prev);
    if (Math.abs(delta) >= 0.3) {
      insights.push({
        id: "trend",
        kind: delta > 0 ? "positive" : "warning",
        title: delta > 0 ? "You're trending upward" : "A gentle downward drift",
        detail:
          delta > 0
            ? "This week is brighter than last week. Whatever you're doing, keep it going."
            : "This week dipped below last week. Be kind to yourself and revisit what usually helps.",
      });
    }
  }

  return insights;
}

export function computeCorrelations(entries: MoodEntry[]): Correlation[] {
  const correlations: Correlation[] = [];

  // Mood vs sleep
  const sleep = entries.filter((e) => e.sleepHours != null);
  if (sleep.length >= 4) {
    const r = pearson(
      sleep.map((e) => e.sleepHours as number),
      sleep.map((e) => e.mood),
    );
    correlations.push({ label: "Sleep", coefficient: r, sample: sleep.length, ...classify(r) });
  }

  // Mood vs intensity
  if (entries.length >= 4) {
    const r = pearson(
      entries.map((e) => e.intensity),
      entries.map((e) => e.mood),
    );
    correlations.push({ label: "Intensity", coefficient: r, sample: entries.length, ...classify(r) });
  }

  // Mood vs weather (encode weather to a brightness score)
  const weatherScore: Record<string, number> = {
    sunny: 5,
    windy: 4,
    cloudy: 3,
    rainy: 2,
    snowy: 2,
    stormy: 1,
  };
  const weather = entries.filter((e) => e.weather && weatherScore[e.weather] != null);
  if (weather.length >= 4) {
    const r = pearson(
      weather.map((e) => weatherScore[e.weather as string]),
      weather.map((e) => e.mood),
    );
    correlations.push({ label: "Weather", coefficient: r, sample: weather.length, ...classify(r) });
  }

  // Per-tag point-biserial style correlation (tag present 1/0 vs mood)
  const allTags = new Set<string>();
  for (const e of entries) for (const t of e.tags) allTags.add(t);
  for (const tag of allTags) {
    const present: number[] = entries.map((e) => (e.tags.includes(tag) ? 1 : 0));
    const count = present.reduce((a, b) => a + b, 0);
    if (count >= 3 && count <= entries.length - 1) {
      const r = pearson(
        present,
        entries.map((e) => e.mood),
      );
      if (Math.abs(r) >= 0.15) {
        correlations.push({ label: tag, coefficient: r, sample: count, ...classify(r) });
      }
    }
  }

  return correlations.sort((a, b) => Math.abs(b.coefficient) - Math.abs(a.coefficient)).slice(0, 8);
}

import { format, subDays } from "date-fns"
import type { MoodEntry } from "./types"

export function dayKey(date: Date | string): string {
  return format(new Date(date), "yyyy-MM-dd")
}

export interface DayAggregate {
  date: string
  avgMood: number
  count: number
  intensity: number
  sleep: number | null
}

/** Aggregate entries by calendar day. */
export function aggregateByDay(entries: MoodEntry[]): Map<string, DayAggregate> {
  const map = new Map<string, { moods: number[]; intensity: number[]; sleep: number[] }>()
  for (const e of entries) {
    const key = dayKey(e.loggedAt)
    const bucket = map.get(key) ?? { moods: [], intensity: [], sleep: [] }
    bucket.moods.push(e.mood)
    bucket.intensity.push(e.intensity)
    if (e.sleepHours != null) bucket.sleep.push(e.sleepHours)
    map.set(key, bucket)
  }
  const result = new Map<string, DayAggregate>()
  for (const [key, b] of map) {
    result.set(key, {
      date: key,
      avgMood: avg(b.moods),
      count: b.moods.length,
      intensity: avg(b.intensity),
      sleep: b.sleep.length ? avg(b.sleep) : null,
    })
  }
  return result
}

function avg(arr: number[]): number {
  if (!arr.length) return 0
  return arr.reduce((a, b) => a + b, 0) / arr.length
}

export interface TrendPoint {
  date: string
  label: string
  mood: number | null
  intensity: number | null
  sleep: number | null
}

/** Build a continuous daily series for the last N days (nulls for missing days). */
export function buildTrendSeries(entries: MoodEntry[], days: number): TrendPoint[] {
  const byDay = aggregateByDay(entries)
  const points: TrendPoint[] = []
  const today = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const d = subDays(today, i)
    const key = dayKey(d)
    const agg = byDay.get(key)
    points.push({
      date: key,
      label: format(d, days > 31 ? "MMM d" : "MMM d"),
      mood: agg ? Number(agg.avgMood.toFixed(2)) : null,
      intensity: agg ? Number(agg.intensity.toFixed(2)) : null,
      sleep: agg?.sleep != null ? Number(agg.sleep.toFixed(1)) : null,
    })
  }
  return points
}

export interface TagFrequency {
  label: string
  count: number
  avgMood: number
}

export function tagFrequencies(entries: MoodEntry[]): TagFrequency[] {
  const map = new Map<string, number[]>()
  for (const e of entries) {
    for (const t of e.tags) {
      map.set(t, [...(map.get(t) ?? []), e.mood])
    }
  }
  return Array.from(map.entries())
    .map(([label, moods]) => ({ label, count: moods.length, avgMood: avg(moods) }))
    .sort((a, b) => b.count - a.count)
}

/** Mood distribution across the 5 buckets. */
export function moodDistribution(entries: MoodEntry[]): { score: number; count: number }[] {
  const counts = [1, 2, 3, 4, 5].map((score) => ({ score, count: 0 }))
  for (const e of entries) {
    const idx = Math.max(1, Math.min(5, Math.round(e.mood))) - 1
    counts[idx].count += 1
  }
  return counts
}

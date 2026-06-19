import {
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Sun,
  Wind,
  type LucideIcon,
} from "lucide-react"

export interface MoodOption {
  value: number // position on the chosen scale (1..scale)
  score: number // normalized 1..5 used for storage + visuals
  label: string
  emoji: string
}

// Calming, perceptually-even mood ramp (oklch). Index by normalized score 1..5.
export const MOOD_COLORS: Record<number, string> = {
  1: "oklch(0.68 0.13 18)", // soft coral
  2: "oklch(0.78 0.11 55)", // warm amber
  3: "oklch(0.83 0.04 95)", // calm sand
  4: "oklch(0.78 0.09 200)", // gentle sky
  5: "oklch(0.74 0.11 165)", // serene green
}

export const MOOD_LABELS: Record<number, string> = {
  1: "Awful",
  2: "Low",
  3: "Okay",
  4: "Good",
  5: "Great",
}

export const MOOD_EMOJI: Record<number, string> = {
  1: "😣",
  2: "😕",
  3: "😐",
  4: "🙂",
  5: "😄",
}

const SCALE_5: MoodOption[] = [
  { value: 1, score: 1, label: "Awful", emoji: "😣" },
  { value: 2, score: 2, label: "Low", emoji: "😕" },
  { value: 3, score: 3, label: "Okay", emoji: "😐" },
  { value: 4, score: 4, label: "Good", emoji: "🙂" },
  { value: 5, score: 5, label: "Great", emoji: "😄" },
]

const SCALE_7: MoodOption[] = [
  { value: 1, score: 1, label: "Awful", emoji: "😭" },
  { value: 2, score: 1, label: "Bad", emoji: "😣" },
  { value: 3, score: 2, label: "Low", emoji: "😕" },
  { value: 4, score: 3, label: "Okay", emoji: "😐" },
  { value: 5, score: 4, label: "Fine", emoji: "🙂" },
  { value: 6, score: 4, label: "Good", emoji: "😊" },
  { value: 7, score: 5, label: "Great", emoji: "😄" },
]

export function getMoodScale(scale: 5 | 7): MoodOption[] {
  return scale === 7 ? SCALE_7 : SCALE_5
}

export function moodColor(score: number): string {
  return MOOD_COLORS[Math.max(1, Math.min(5, Math.round(score)))]
}

export function moodLabel(score: number): string {
  return MOOD_LABELS[Math.max(1, Math.min(5, Math.round(score)))]
}

export function moodEmoji(score: number): string {
  return MOOD_EMOJI[Math.max(1, Math.min(5, Math.round(score)))]
}

export interface WeatherOption {
  value: string
  label: string
  icon: LucideIcon
}

export const WEATHER_OPTIONS: WeatherOption[] = [
  { value: "sunny", label: "Sunny", icon: Sun },
  { value: "cloudy", label: "Cloudy", icon: Cloud },
  { value: "rainy", label: "Rainy", icon: CloudRain },
  { value: "snowy", label: "Snowy", icon: CloudSnow },
  { value: "stormy", label: "Stormy", icon: CloudLightning },
  { value: "windy", label: "Windy", icon: Wind },
]

export const TAG_CATEGORIES = [
  "activity",
  "sleep",
  "social",
  "diet",
  "health",
  "other",
] as const

export const DEFAULT_TAGS: { label: string; category: string }[] = [
  { label: "Exercise", category: "activity" },
  { label: "Work", category: "activity" },
  { label: "Study", category: "activity" },
  { label: "Outdoors", category: "activity" },
  { label: "Friends", category: "social" },
  { label: "Family", category: "social" },
  { label: "Alone time", category: "social" },
  { label: "Good sleep", category: "sleep" },
  { label: "Poor sleep", category: "sleep" },
  { label: "Healthy meal", category: "diet" },
  { label: "Caffeine", category: "diet" },
  { label: "Meditation", category: "health" },
  { label: "Screen time", category: "other" },
]

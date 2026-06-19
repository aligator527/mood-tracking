export interface User {
  id: string
  email: string
  name: string
  onboarded: boolean
  mfaEnabled: boolean
  goals: string[]
  reminderFrequency: "off" | "daily" | "twice_daily" | "weekly"
  reminderTime: string
  preferredScale: 5 | 7
  weeklyDigest: boolean
}

export interface MoodEntry {
  id: string
  userId: string
  mood: number // 1..5 normalized score
  intensity: number // 1..10
  note: string | null
  tags: string[]
  sleepHours: number | null
  weather: string | null
  loggedAt: string
  createdAt: string
  updatedAt: string
}

export interface Tag {
  id: string
  label: string
  category: "activity" | "sleep" | "social" | "diet" | "health" | "other"
  color: string
  createdAt: string
}

export interface Insight {
  id: string
  kind: "positive" | "neutral" | "warning"
  title: string
  detail: string
}

export interface Correlation {
  label: string
  coefficient: number
  strength: "strong" | "moderate" | "weak" | "none"
  direction: "positive" | "negative"
  sample: number
}

export interface InsightsResponse {
  insights: Insight[]
  correlations: Correlation[]
  summary: {
    totalEntries: number
    average: number
    streak: number
    activeDays: number
  }
}

export interface NewEntryInput {
  mood: number
  intensity: number
  note?: string | null
  tags: string[]
  sleepHours?: number | null
  weather?: string | null
  loggedAt?: string
}

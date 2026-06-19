import axios from "axios"
import type {
  Correlation,
  Insight,
  InsightsResponse,
  MoodEntry,
  NewEntryInput,
  Tag,
  User,
} from "./types"

const baseURL = import.meta.env.VITE_API_URL ?? "/api"

export const api = axios.create({
  baseURL,
  withCredentials: true,
})

export interface ApiErrorShape {
  error: string
  details?: { path: string; message: string }[]
}

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError<ApiErrorShape>(err)) {
    return err.response?.data?.error ?? err.message
  }
  if (err instanceof Error) return err.message
  return "Something went wrong"
}

// --- Auth ---
export interface AuthResponse {
  user: User
  token: string
}
export interface MfaChallenge {
  mfaRequired: true
  mfaToken: string
}

export async function register(input: {
  name: string
  email: string
  password: string
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/register", input)
  return data
}

export async function login(input: {
  email: string
  password: string
}): Promise<AuthResponse | MfaChallenge> {
  const { data } = await api.post<AuthResponse | MfaChallenge>("/auth/login", input)
  return data
}

export async function loginMfa(input: {
  mfaToken: string
  code: string
}): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>("/auth/login/mfa", input)
  return data
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout")
}

export async function fetchMe(): Promise<User> {
  const { data } = await api.get<{ user: User }>("/auth/me")
  return data.user
}

export async function updateProfile(input: Partial<User>): Promise<User> {
  const { data } = await api.patch<{ user: User }>("/profile", input)
  return data.user
}

export async function deleteAccount(): Promise<void> {
  await api.delete("/profile")
}

// --- MFA management ---
export interface MfaSetup {
  secret: string
  otpauthUrl: string
  qr: string
}
export async function setupMfa(): Promise<MfaSetup> {
  const { data } = await api.post<MfaSetup>("/auth/mfa/setup")
  return data
}
export async function enableMfa(code: string): Promise<User> {
  const { data } = await api.post<{ user: User }>("/auth/mfa/enable", { code })
  return data.user
}
export async function disableMfa(): Promise<User> {
  const { data } = await api.post<{ user: User }>("/auth/mfa/disable")
  return data.user
}

// --- Entries ---
export async function fetchEntries(days = 90): Promise<MoodEntry[]> {
  const { data } = await api.get<{ entries: MoodEntry[] }>("/entries", { params: { days } })
  return data.entries
}
export async function createEntry(input: NewEntryInput): Promise<MoodEntry> {
  const { data } = await api.post<{ entry: MoodEntry }>("/entries", input)
  return data.entry
}
export async function updateEntry(id: string, input: Partial<NewEntryInput>): Promise<MoodEntry> {
  const { data } = await api.patch<{ entry: MoodEntry }>(`/entries/${id}`, input)
  return data.entry
}
export async function deleteEntry(id: string): Promise<void> {
  await api.delete(`/entries/${id}`)
}

// --- Tags ---
export async function fetchTags(): Promise<Tag[]> {
  const { data } = await api.get<{ tags: Tag[] }>("/tags")
  return data.tags
}
export async function createTag(input: {
  label: string
  category: string
  color?: string
}): Promise<Tag> {
  const { data } = await api.post<{ tag: Tag }>("/tags", input)
  return data.tag
}
export async function deleteTag(id: string): Promise<void> {
  await api.delete(`/tags/${id}`)
}

// --- Insights ---
export async function fetchInsights(days = 90): Promise<InsightsResponse> {
  const { data } = await api.get<InsightsResponse>("/insights", { params: { days } })
  return data
}

// --- Export ---
export async function downloadExport(format: "json" | "csv"): Promise<void> {
  const res = await api.get("/export", { params: { format }, responseType: "blob" })
  const url = URL.createObjectURL(res.data as Blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `aura-mood-${new Date().toISOString().slice(0, 10)}.${format}`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export type { Insight, Correlation }

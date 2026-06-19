import * as React from "react"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { format, isToday } from "date-fns"
import { ArrowRight, CalendarDays, Flame, Plus, Smile, Sparkles, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/hooks/use-auth"
import { useLayout } from "@/components/layout/app-layout"
import { useDeleteEntry, useEntries, useInsights } from "@/hooks/use-mood-data"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { InsightCard } from "@/components/analytics/insight-card"
import { getErrorMessage } from "@/lib/api"
import { moodColor, moodEmoji, moodLabel } from "@/lib/moods"
import { dayKey } from "@/lib/analytics"
import type { MoodEntry } from "@/lib/types"

function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return "Good morning"
  if (h < 18) return "Good afternoon"
  return "Good evening"
}

export function DashboardPage() {
  const { user } = useAuth()
  const { openLog } = useLayout()
  const { data: entries, isLoading } = useEntries()
  const { data: insights } = useInsights(90)

  const loggedToday = React.useMemo(
    () => (entries ?? []).some((e) => dayKey(e.loggedAt) === dayKey(new Date())),
    [entries],
  )

  const recent = (entries ?? []).slice(0, 6)
  const summary = insights?.summary
  const topInsight = insights?.insights[0]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{format(new Date(), "EEEE, MMMM d")}</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {greeting()}, {user?.name?.split(" ")[0]}
        </h1>
      </div>

      {/* Check-in hero */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-border/60 aura-bg p-6 sm:p-8"
      >
        <div className="relative z-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-md">
            <h2 className="text-xl font-semibold">
              {loggedToday ? "You've checked in today" : "How are you feeling?"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {loggedToday
                ? "Want to log another moment? Feelings can shift through the day."
                : "Take a mindful moment to capture your mood right now."}
            </p>
          </div>
          <Button size="lg" onClick={openLog} className="gap-2">
            <Plus className="size-4" /> {loggedToday ? "Add another" : "Check in now"}
          </Button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={Flame} label="Day streak" value={summary?.streak ?? 0} suffix="days" loading={isLoading} />
        <StatCard
          icon={Smile}
          label="Avg mood"
          value={summary ? moodLabel(summary.average) : "—"}
          loading={isLoading}
        />
        <StatCard icon={Sparkles} label="Check-ins" value={summary?.totalEntries ?? 0} loading={isLoading} />
        <StatCard icon={CalendarDays} label="Active days" value={summary?.activeDays ?? 0} loading={isLoading} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent entries */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Recent check-ins</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/app/analytics">
                View all <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
            ) : recent.length ? (
              recent.map((e) => <EntryRow key={e.id} entry={e} />)
            ) : (
              <EmptyState onLog={openLog} />
            )}
          </CardContent>
        </Card>

        {/* Insight spotlight */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" /> Spotlight
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topInsight ? (
              <InsightCard insight={topInsight} />
            ) : (
              <p className="text-sm text-muted-foreground">
                Your personalized insights will appear here as you check in.
              </p>
            )}
            <Button variant="outline" className="w-full" asChild>
              <Link to="/app/analytics">
                Explore insights <ArrowRight className="size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  suffix,
  loading,
}: {
  icon: typeof Flame
  label: string
  value: string | number
  suffix?: string
  loading?: boolean
}) {
  return (
    <Card className="gap-2 py-4">
      <CardContent className="flex flex-col gap-1.5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" />
        </div>
        {loading ? (
          <Skeleton className="h-7 w-16" />
        ) : (
          <p className="text-2xl font-semibold tracking-tight">
            {value}
            {suffix ? <span className="ml-1 text-sm font-normal text-muted-foreground">{suffix}</span> : null}
          </p>
        )}
        <p className="text-xs text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  )
}

function EntryRow({ entry }: { entry: MoodEntry }) {
  const del = useDeleteEntry()
  const onDelete = async () => {
    try {
      await del.mutateAsync(entry.id)
      toast.success("Entry removed")
    } catch (err) {
      toast.error("Couldn't delete", { description: getErrorMessage(err) })
    }
  }
  return (
    <div className="group flex items-center gap-3 rounded-xl border border-border/50 p-3 transition-colors hover:bg-muted/50">
      <div
        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-xl"
        style={{ backgroundColor: `color-mix(in oklch, ${moodColor(entry.mood)} 20%, transparent)` }}
      >
        {moodEmoji(entry.mood)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{moodLabel(entry.mood)}</span>
          <span className="text-xs text-muted-foreground">
            {isToday(new Date(entry.loggedAt))
              ? format(new Date(entry.loggedAt), "h:mm a")
              : format(new Date(entry.loggedAt), "MMM d, h:mm a")}
          </span>
        </div>
        {entry.note ? (
          <p className="truncate text-sm text-muted-foreground">{entry.note}</p>
        ) : entry.tags.length ? (
          <div className="mt-0.5 flex flex-wrap gap-1">
            {entry.tags.slice(0, 4).map((t) => (
              <Badge key={t} variant="muted" className="text-[0.65rem]">
                {t}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onDelete}
        className="opacity-0 transition-opacity group-hover:opacity-100"
      >
        <Trash2 className="size-3.5 text-muted-foreground" />
      </Button>
    </div>
  )
}

function EmptyState({ onLog }: { onLog: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <div className="text-4xl">🌱</div>
      <div>
        <p className="font-medium">No check-ins yet</p>
        <p className="text-sm text-muted-foreground">Your reflection journey starts with one moment.</p>
      </div>
      <Button onClick={onLog} className="gap-2">
        <Plus className="size-4" /> Log your first mood
      </Button>
    </div>
  )
}

import * as React from "react"
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
} from "recharts"
import { Download, FileJson, FileSpreadsheet, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { useEntries, useInsights } from "@/hooks/use-mood-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loader } from "@/components/loader"
import { CalendarHeatmap } from "@/components/analytics/calendar-heatmap"
import { TrendChart } from "@/components/analytics/trend-chart"
import { InsightCard } from "@/components/analytics/insight-card"
import { CorrelationList } from "@/components/analytics/correlation-list"
import { downloadExport, getErrorMessage } from "@/lib/api"
import { moodColor, moodLabel } from "@/lib/moods"
import { moodDistribution, tagFrequencies } from "@/lib/analytics"
import { cn } from "@/lib/utils"

const PERIODS = [
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
] as const

export function AnalyticsPage() {
  const [days, setDays] = React.useState<number>(30)
  const { data: entries, isLoading } = useEntries()
  const { data: insights } = useInsights(days)

  const windowEntries = React.useMemo(() => {
    if (!entries) return []
    const since = Date.now() - days * 86400000
    return entries.filter((e) => new Date(e.loggedAt).getTime() >= since)
  }, [entries, days])

  const distribution = React.useMemo(() => moodDistribution(windowEntries), [windowEntries])
  const topTags = React.useMemo(() => tagFrequencies(windowEntries).slice(0, 8), [windowEntries])

  const exportData = async (format: "json" | "csv") => {
    try {
      await downloadExport(format)
      toast.success(`Exported as ${format.toUpperCase()}`)
    } catch (err) {
      toast.error("Export failed", { description: getErrorMessage(err) })
    }
  }

  if (isLoading) return <Loader label="Loading your insights…" />

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Insights</h1>
          <p className="text-sm text-muted-foreground">Understand the patterns shaping your mood.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-border p-1">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                onClick={() => setDays(p.value)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  days === p.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Smart insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" /> Smart insights
          </CardTitle>
          <CardDescription>On-device pattern detection across your check-ins.</CardDescription>
        </CardHeader>
        <CardContent>
          {insights?.insights.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {insights.insights.map((ins, i) => (
                <InsightCard key={ins.id} insight={ins} index={i} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Log a few more days to unlock insights.</p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Trend */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Mood trend</CardTitle>
            <CardDescription>How your mood shifts against sleep and intensity.</CardDescription>
          </CardHeader>
          <CardContent>
            <TrendChart entries={windowEntries} days={days} />
          </CardContent>
        </Card>

        {/* Heatmap */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Calendar heatmap</CardTitle>
            <CardDescription>Each day, colored by your dominant mood.</CardDescription>
          </CardHeader>
          <CardContent>
            <CalendarHeatmap entries={entries ?? []} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Correlations */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Correlation analysis</CardTitle>
            <CardDescription>What tracks most strongly with how you feel.</CardDescription>
          </CardHeader>
          <CardContent>
            <CorrelationList correlations={insights?.correlations ?? []} />
          </CardContent>
        </Card>

        {/* Distribution */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Mood mix</CardTitle>
            <CardDescription>Distribution over {days} days.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distribution} margin={{ top: 8, right: 8, left: -28, bottom: 0 }}>
                  <XAxis
                    dataKey="score"
                    tickFormatter={(s) => moodLabel(s)}
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                  />
                  <RechartsTooltip
                    cursor={{ fill: "var(--muted)", opacity: 0.4 }}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid var(--border)",
                      background: "var(--card)",
                      fontSize: 12,
                    }}
                    formatter={(value) => [`${value} entries`, "Count"]}
                    labelFormatter={(s) => moodLabel(Number(s))}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {distribution.map((d) => (
                      <Cell key={d.score} fill={moodColor(d.score)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top tags + export */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Most frequent tags</CardTitle>
            <CardDescription>With the average mood on days they appear.</CardDescription>
          </CardHeader>
          <CardContent>
            {topTags.length ? (
              <div className="flex flex-wrap gap-2">
                {topTags.map((t) => (
                  <div
                    key={t.label}
                    className="flex items-center gap-2 rounded-full border border-border/60 py-1.5 pl-1.5 pr-3"
                  >
                    <span
                      className="flex size-6 items-center justify-center rounded-full text-xs font-semibold"
                      style={{ backgroundColor: `color-mix(in oklch, ${moodColor(t.avgMood)} 30%, transparent)` }}
                    >
                      {t.count}
                    </span>
                    <span className="text-sm font-medium">{t.label}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No tags logged in this period yet.</p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="size-4" /> Export your data
            </CardTitle>
            <CardDescription>Your data is always yours. Download anytime.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Button variant="outline" onClick={() => exportData("csv")} className="justify-start gap-2">
              <FileSpreadsheet className="size-4" /> Download CSV
            </Button>
            <Button variant="outline" onClick={() => exportData("json")} className="justify-start gap-2">
              <FileJson className="size-4" /> Download JSON
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

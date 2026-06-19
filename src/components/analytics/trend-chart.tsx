import * as React from "react"
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { buildTrendSeries, type TrendPoint } from "@/lib/analytics"
import { moodColor, moodLabel } from "@/lib/moods"
import type { MoodEntry } from "@/lib/types"
import { cn } from "@/lib/utils"

type Overlay = "none" | "sleep" | "intensity"

const OVERLAYS: { value: Overlay; label: string; color: string }[] = [
  { value: "none", label: "Mood only", color: "var(--primary)" },
  { value: "sleep", label: "+ Sleep", color: "oklch(0.7 0.13 220)" },
  { value: "intensity", label: "+ Intensity", color: "oklch(0.75 0.15 30)" },
]

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload: TrendPoint }[] }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  if (p.mood == null) return null
  return (
    <div className="rounded-xl border border-border/60 glass px-3 py-2 text-xs shadow-lg">
      <p className="font-medium">{p.label}</p>
      <p style={{ color: moodColor(p.mood) }}>Mood: {moodLabel(p.mood)} ({p.mood.toFixed(1)})</p>
      {p.sleep != null ? <p className="text-muted-foreground">Sleep: {p.sleep}h</p> : null}
      {p.intensity != null ? (
        <p className="text-muted-foreground">Intensity: {p.intensity.toFixed(1)}/10</p>
      ) : null}
    </div>
  )
}

export function TrendChart({ entries, days }: { entries: MoodEntry[]; days: number }) {
  const [overlay, setOverlay] = React.useState<Overlay>("none")
  const data = React.useMemo(() => buildTrendSeries(entries, days), [entries, days])

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {OVERLAYS.map((o) => (
          <button
            key={o.value}
            onClick={() => setOverlay(o.value)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              overlay === o.value
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:bg-muted",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="moodFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              tickLine={false}
              axisLine={false}
              minTickGap={24}
            />
            <YAxis
              yAxisId="mood"
              domain={[1, 5]}
              ticks={[1, 2, 3, 4, 5]}
              tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              tickLine={false}
              axisLine={false}
            />
            {overlay !== "none" ? (
              <YAxis
                yAxisId="overlay"
                orientation="right"
                domain={overlay === "sleep" ? [0, 12] : [1, 10]}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
              />
            ) : null}
            <Tooltip content={<ChartTooltip />} />
            <Area
              yAxisId="mood"
              type="monotone"
              dataKey="mood"
              stroke="var(--primary)"
              strokeWidth={2.5}
              fill="url(#moodFill)"
              connectNulls
              dot={false}
              activeDot={{ r: 4 }}
            />
            {overlay === "sleep" ? (
              <Line
                yAxisId="overlay"
                type="monotone"
                dataKey="sleep"
                stroke="oklch(0.7 0.13 220)"
                strokeWidth={2}
                strokeDasharray="4 4"
                connectNulls
                dot={false}
              />
            ) : null}
            {overlay === "intensity" ? (
              <Line
                yAxisId="overlay"
                type="monotone"
                dataKey="intensity"
                stroke="oklch(0.75 0.15 30)"
                strokeWidth={2}
                strokeDasharray="4 4"
                connectNulls
                dot={false}
              />
            ) : null}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

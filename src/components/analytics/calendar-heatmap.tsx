import * as React from "react"
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  subMonths,
} from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { aggregateByDay, dayKey } from "@/lib/analytics"
import { moodColor, moodEmoji, moodLabel } from "@/lib/moods"
import type { MoodEntry } from "@/lib/types"
import { cn } from "@/lib/utils"

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"]

export function CalendarHeatmap({ entries }: { entries: MoodEntry[] }) {
  const [month, setMonth] = React.useState(() => new Date())
  const byDay = React.useMemo(() => aggregateByDay(entries), [entries])

  const days = React.useMemo(() => {
    const start = startOfMonth(month)
    const end = endOfMonth(month)
    const all = eachDayOfInterval({ start, end })
    const leadingBlanks = start.getDay()
    return { all, leadingBlanks }
  }, [month])

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold">{format(month, "MMMM yyyy")}</h3>
        <div className="flex gap-1">
          <Button variant="outline" size="icon-sm" onClick={() => setMonth((m) => subMonths(m, 1))}>
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setMonth((m) => addMonths(m, 1))}
            disabled={isSameMonth(month, new Date())}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((d, i) => (
          <div key={i} className="pb-1 text-center text-xs font-medium text-muted-foreground">
            {d}
          </div>
        ))}
        {Array.from({ length: days.leadingBlanks }).map((_, i) => (
          <div key={`blank-${i}`} />
        ))}
        {days.all.map((day) => {
          const agg = byDay.get(dayKey(day))
          const has = !!agg
          return (
            <Tooltip key={day.toISOString()}>
              <TooltipTrigger asChild>
                <div
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-lg border text-xs transition-transform hover:scale-105",
                    has ? "border-transparent text-foreground" : "border-border/50 text-muted-foreground/50",
                    isToday(day) && "ring-2 ring-primary ring-offset-1 ring-offset-background",
                  )}
                  style={
                    has
                      ? {
                          backgroundColor: `color-mix(in oklch, ${moodColor(agg.avgMood)} 70%, transparent)`,
                        }
                      : undefined
                  }
                >
                  {has ? (
                    <span className="text-sm">{moodEmoji(agg.avgMood)}</span>
                  ) : (
                    format(day, "d")
                  )}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                {has ? (
                  <span>
                    {format(day, "MMM d")} · {moodLabel(agg.avgMood)}
                    {agg.count > 1 ? ` · ${agg.count} entries` : ""}
                  </span>
                ) : (
                  <span>{format(day, "MMM d")} · No entry</span>
                )}
              </TooltipContent>
            </Tooltip>
          )
        })}
      </div>

      {/* Legend */}
      <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <span>Awful</span>
        {[1, 2, 3, 4, 5].map((s) => (
          <span
            key={s}
            className="size-4 rounded"
            style={{ backgroundColor: moodColor(s) }}
            aria-hidden
          />
        ))}
        <span>Great</span>
      </div>
    </div>
  )
}

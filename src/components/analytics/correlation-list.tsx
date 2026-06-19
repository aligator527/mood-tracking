import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import type { Correlation } from "@/lib/types"
import { cn } from "@/lib/utils"

export function CorrelationList({ correlations }: { correlations: Correlation[] }) {
  if (!correlations.length) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Keep logging context like sleep, weather, and tags to reveal correlations.
      </p>
    )
  }

  return (
    <div className="space-y-3">
      {correlations.map((c) => {
        const positive = c.direction === "positive"
        const magnitude = Math.min(100, Math.abs(c.coefficient) * 100)
        return (
          <div key={c.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-lg",
                    positive
                      ? "bg-[oklch(0.74_0.11_165)]/14 text-[oklch(0.5_0.12_165)]"
                      : "bg-[oklch(0.68_0.13_18)]/14 text-[oklch(0.55_0.16_18)]",
                  )}
                >
                  {positive ? (
                    <ArrowUpRight className="size-3.5" />
                  ) : (
                    <ArrowDownRight className="size-3.5" />
                  )}
                </span>
                <span className="font-medium">{c.label}</span>
                <span className="text-xs text-muted-foreground capitalize">{c.strength}</span>
              </div>
              <span className="tabular-nums text-muted-foreground">
                {c.coefficient > 0 ? "+" : ""}
                {c.coefficient.toFixed(2)}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full", positive ? "bg-[oklch(0.74_0.11_165)]" : "bg-[oklch(0.68_0.13_18)]")}
                style={{ width: `${magnitude}%` }}
              />
            </div>
          </div>
        )
      })}
      <p className="pt-2 text-xs text-muted-foreground">
        Correlation strength with your mood (−1 to +1). Not necessarily causation.
      </p>
    </div>
  )
}

import { motion } from "framer-motion"
import { Lightbulb, TrendingUp, TriangleAlert } from "lucide-react"
import type { Insight } from "@/lib/types"
import { cn } from "@/lib/utils"

const STYLES = {
  positive: { icon: TrendingUp, ring: "bg-[oklch(0.74_0.11_165)]/12 text-[oklch(0.5_0.12_165)]" },
  warning: { icon: TriangleAlert, ring: "bg-[oklch(0.78_0.11_55)]/14 text-[oklch(0.55_0.13_55)]" },
  neutral: { icon: Lightbulb, ring: "bg-primary/10 text-primary" },
} as const

export function InsightCard({ insight, index = 0 }: { insight: Insight; index?: number }) {
  const style = STYLES[insight.kind]
  const Icon = style.icon
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      className="flex gap-3 rounded-2xl border border-border/60 bg-card p-4"
    >
      <div className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", style.ring)}>
        <Icon className="size-4.5" />
      </div>
      <div>
        <p className="text-sm font-semibold leading-snug">{insight.title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{insight.detail}</p>
      </div>
    </motion.div>
  )
}

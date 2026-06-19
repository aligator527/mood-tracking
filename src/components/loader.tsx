import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

export function Loader({ fullscreen = false, label }: { fullscreen?: boolean; label?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4",
        fullscreen ? "min-h-screen w-full aura-bg" : "py-16",
      )}
    >
      <motion.div
        className="relative size-12"
        animate={{ rotate: 360 }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
      >
        <div className="absolute inset-0 rounded-full border-2 border-primary/20" />
        <div className="absolute inset-0 rounded-full border-t-2 border-primary" />
      </motion.div>
      {label ? <p className="text-sm text-muted-foreground">{label}</p> : null}
    </div>
  )
}

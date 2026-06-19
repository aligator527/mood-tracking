import * as React from "react"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden p-12 aura-bg lg:flex">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <span className="text-lg font-semibold">A</span>
          </div>
          <span className="text-lg font-semibold tracking-tight">Aura</span>
        </Link>
        <div className="absolute right-0 top-1/3 size-80 rounded-full bg-primary/20 blur-3xl animate-aura-float" />
        <div className="relative max-w-sm">
          <p className="text-2xl font-medium leading-snug text-balance">
            “Feelings come and go like clouds in a windy sky. Conscious breathing is my anchor.”
          </p>
          <p className="mt-4 text-sm text-muted-foreground">— Thích Nhất Hạnh</p>
        </div>
        <p className="relative text-sm text-muted-foreground">Mood tracking for a calmer mind.</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <Link to="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <span className="text-lg font-semibold">A</span>
            </div>
            <span className="text-lg font-semibold tracking-tight">Aura</span>
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 mb-8 text-sm text-muted-foreground">{subtitle}</p>
          {children}
        </motion.div>
      </div>
    </div>
  )
}

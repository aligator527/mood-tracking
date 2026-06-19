import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import {
  ArrowRight,
  BarChart3,
  CalendarHeart,
  Fingerprint,
  LineChart,
  Sparkles,
  Tags,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { MOOD_EMOJI } from "@/lib/moods"

const FEATURES = [
  {
    icon: Sparkles,
    title: "Quick check-ins",
    desc: "Capture how you feel in seconds with an expressive mood scale and intensity slider.",
  },
  {
    icon: Tags,
    title: "Context that matters",
    desc: "Tag activities, sleep, weather and people to understand what moves your mood.",
  },
  {
    icon: CalendarHeart,
    title: "Calendar heatmap",
    desc: "See your month at a glance, colored by your dominant daily mood.",
  },
  {
    icon: LineChart,
    title: "Trend graphs",
    desc: "Interactive 7, 30 and 90-day charts mapping emotions against your habits.",
  },
  {
    icon: BarChart3,
    title: "Smart insights",
    desc: "On-device pattern detection surfaces correlations between mood, sleep & more.",
  },
  {
    icon: Fingerprint,
    title: "Private by design",
    desc: "Multi-factor auth and an optional biometric app-lock keep reflections yours.",
  },
]

export function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden">
      {/* Nav */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <span className="text-lg font-semibold">A</span>
          </div>
          <span className="text-lg font-semibold tracking-tight">Aura</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link to="/login">Log in</Link>
          </Button>
          <Button asChild>
            <Link to="/register">Get started</Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative aura-bg">
        <div className="absolute -top-20 left-1/4 size-72 rounded-full bg-primary/20 blur-3xl animate-aura-float" />
        <div className="mx-auto flex max-w-3xl flex-col items-center px-6 pt-16 pb-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/60 glass px-4 py-1.5 text-sm text-muted-foreground"
          >
            <Sparkles className="size-3.5 text-primary" />
            Your mind, gently understood
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl"
          >
            Track your mood. <br />
            <span className="bg-gradient-to-r from-primary to-[oklch(0.7_0.13_220)] bg-clip-text text-transparent">
              Discover your patterns.
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="mt-6 max-w-xl text-balance text-lg text-muted-foreground"
          >
            A calm, beautiful space for daily reflection. Log how you feel, add context, and let
            Aura reveal the gentle threads connecting your days.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mt-9 flex flex-col items-center gap-3 sm:flex-row"
          >
            <Button size="lg" asChild className="gap-2">
              <Link to="/register">
                Start tracking free <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/login">I have an account</Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-16 flex items-center gap-3 rounded-3xl border border-border/60 glass p-4"
          >
            {Object.values(MOOD_EMOJI).map((emoji, i) => (
              <motion.span
                key={emoji}
                className="text-3xl sm:text-4xl"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.2 }}
              >
                {emoji}
              </motion.span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-semibold tracking-tight">
          Everything you need to feel seen
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
          Thoughtfully designed tools that make self-reflection effortless and insightful.
        </p>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="rounded-2xl border border-border/60 bg-card p-6 transition-shadow hover:shadow-md"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <f.icon className="size-5" />
              </div>
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div className="relative overflow-hidden rounded-3xl aura-bg border border-border/60 px-8 py-16 text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Begin your reflection practice today
          </h2>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Free, private, and always in your control. Export your data anytime.
          </p>
          <Button size="lg" asChild className="mt-8 gap-2">
            <Link to="/register">
              Create your free account <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border/60 py-8 text-center text-sm text-muted-foreground">
        Aura — Mood tracking for a calmer mind.
      </footer>
    </div>
  )
}

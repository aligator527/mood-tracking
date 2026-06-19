import * as React from "react"
import { useNavigate } from "react-router-dom"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowLeft, ArrowRight, Bell, Check, Gauge, Loader2, Target } from "lucide-react"
import { toast } from "sonner"
import { useAuth, persistProfile } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { getErrorMessage } from "@/lib/api"
import { getMoodScale } from "@/lib/moods"
import { cn } from "@/lib/utils"

const GOALS = [
  "Reduce stress",
  "Sleep better",
  "Manage anxiety",
  "Notice patterns",
  "Build gratitude",
  "Improve focus",
  "Track therapy progress",
  "Boost daily mood",
]

const REMINDERS = [
  { value: "off", label: "No reminders", desc: "I'll check in on my own" },
  { value: "daily", label: "Once a day", desc: "A gentle evening nudge" },
  { value: "twice_daily", label: "Twice a day", desc: "Morning and evening" },
  { value: "weekly", label: "Weekly", desc: "A light weekly prompt" },
] as const

export function OnboardingPage() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = React.useState(0)
  const [goals, setGoals] = React.useState<string[]>(user?.goals ?? [])
  const [scale, setScale] = React.useState<5 | 7>(user?.preferredScale ?? 5)
  const [reminder, setReminder] = React.useState<(typeof REMINDERS)[number]["value"]>("daily")
  const [saving, setSaving] = React.useState(false)

  const total = 3
  const toggleGoal = (g: string) =>
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]))

  const finish = async () => {
    setSaving(true)
    try {
      const updated = await persistProfile({
        goals,
        preferredScale: scale,
        reminderFrequency: reminder,
        onboarded: true,
      })
      setUser(updated)
      toast.success("You're all set", { description: "Welcome to Aura." })
      navigate("/app")
    } catch (err) {
      toast.error("Couldn't save preferences", { description: getErrorMessage(err) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center aura-bg px-6 py-12">
      <Card className="w-full max-w-lg p-8">
        <div className="mb-8">
          <div className="mb-3 flex items-center justify-between text-sm text-muted-foreground">
            <span>Step {step + 1} of {total}</span>
            <span>{Math.round(((step + 1) / total) * 100)}%</span>
          </div>
          <Progress value={((step + 1) / total) * 100} />
        </div>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <Step key="goals" icon={Target} title="What brings you here?" desc="Pick any goals that resonate. This personalizes your experience.">
              <div className="grid grid-cols-2 gap-2.5">
                {GOALS.map((g) => {
                  const active = goals.includes(g)
                  return (
                    <button
                      key={g}
                      onClick={() => toggleGoal(g)}
                      className={cn(
                        "flex items-center gap-2 rounded-xl border-2 px-3 py-3 text-left text-sm font-medium transition-all",
                        active
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-foreground hover:bg-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                          active ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40",
                        )}
                      >
                        {active ? <Check className="size-2.5" /> : null}
                      </span>
                      {g}
                    </button>
                  )
                })}
              </div>
            </Step>
          )}

          {step === 1 && (
            <Step key="scale" icon={Gauge} title="Choose your mood scale" desc="How granular do you want your check-ins to be?">
              <div className="space-y-3">
                {([5, 7] as const).map((s) => {
                  const active = scale === s
                  return (
                    <button
                      key={s}
                      onClick={() => setScale(s)}
                      className={cn(
                        "w-full rounded-2xl border-2 p-4 text-left transition-all",
                        active ? "border-primary bg-primary/5" : "border-border hover:bg-muted",
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{s}-point scale</span>
                        <span className="text-xs text-muted-foreground">
                          {s === 5 ? "Simple & fast" : "More nuance"}
                        </span>
                      </div>
                      <div className="mt-3 flex gap-2">
                        {getMoodScale(s).map((m) => (
                          <span key={m.value} className="text-2xl">
                            {m.emoji}
                          </span>
                        ))}
                      </div>
                    </button>
                  )
                })}
              </div>
            </Step>
          )}

          {step === 2 && (
            <Step key="reminder" icon={Bell} title="Stay consistent" desc="When should we gently remind you to check in?">
              <div className="space-y-2.5">
                {REMINDERS.map((r) => {
                  const active = reminder === r.value
                  return (
                    <button
                      key={r.value}
                      onClick={() => setReminder(r.value)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition-all",
                        active ? "border-primary bg-primary/5" : "border-border hover:bg-muted",
                      )}
                    >
                      <div>
                        <p className="font-medium">{r.label}</p>
                        <p className="text-xs text-muted-foreground">{r.desc}</p>
                      </div>
                      <span
                        className={cn(
                          "flex size-5 items-center justify-center rounded-full border-2",
                          active ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40",
                        )}
                      >
                        {active ? <Check className="size-3" /> : null}
                      </span>
                    </button>
                  )
                })}
              </div>
            </Step>
          )}
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            <ArrowLeft className="size-4" /> Back
          </Button>
          {step < total - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)}>
              Continue <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button onClick={finish} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
              Finish setup
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}

function Step({
  icon: Icon,
  title,
  desc,
  children,
}: {
  icon: typeof Target
  title: string
  desc: string
  children: React.ReactNode
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.25 }}
    >
      <div className="mb-5 flex flex-col items-center text-center">
        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="size-6" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">{desc}</p>
      </div>
      {children}
    </motion.div>
  )
}

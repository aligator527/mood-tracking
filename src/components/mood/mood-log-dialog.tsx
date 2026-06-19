import * as React from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Check, Loader2, Moon, Plus, Sparkles, X } from "lucide-react"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/use-auth"
import { useCreateEntry, useCreateTag, useTags } from "@/hooks/use-mood-data"
import { DEFAULT_TAGS, WEATHER_OPTIONS, getMoodScale, moodColor } from "@/lib/moods"
import { getErrorMessage } from "@/lib/api"
import { cn } from "@/lib/utils"

interface MoodLogDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function MoodLogDialog({ open, onOpenChange }: MoodLogDialogProps) {
  const { user } = useAuth()
  const scale = getMoodScale(user?.preferredScale ?? 5)
  const { data: savedTags } = useTags()
  const createEntry = useCreateEntry()
  const createTag = useCreateTag()

  const [option, setOption] = React.useState<number | null>(null)
  const [intensity, setIntensity] = React.useState(5)
  const [selectedTags, setSelectedTags] = React.useState<string[]>([])
  const [weather, setWeather] = React.useState<string | null>(null)
  const [sleepHours, setSleepHours] = React.useState<number>(7)
  const [note, setNote] = React.useState("")
  const [customTag, setCustomTag] = React.useState("")

  const reset = React.useCallback(() => {
    setOption(null)
    setIntensity(5)
    setSelectedTags([])
    setWeather(null)
    setSleepHours(7)
    setNote("")
    setCustomTag("")
  }, [])

  React.useEffect(() => {
    if (open) reset()
  }, [open, reset])

  const tagPalette = React.useMemo(() => {
    const labels = new Set<string>()
    const merged: { label: string; category: string }[] = []
    for (const t of savedTags ?? []) {
      if (!labels.has(t.label)) {
        labels.add(t.label)
        merged.push({ label: t.label, category: t.category })
      }
    }
    for (const t of DEFAULT_TAGS) {
      if (!labels.has(t.label)) {
        labels.add(t.label)
        merged.push(t)
      }
    }
    return merged
  }, [savedTags])

  const toggleTag = (label: string) => {
    setSelectedTags((prev) =>
      prev.includes(label) ? prev.filter((t) => t !== label) : [...prev, label],
    )
  }

  const addCustomTag = async () => {
    const label = customTag.trim()
    if (!label) return
    if (!selectedTags.includes(label)) setSelectedTags((p) => [...p, label])
    setCustomTag("")
    try {
      await createTag.mutateAsync({ label, category: "other" })
    } catch {
      /* tag may already exist; selection still applies */
    }
  }

  const selected = option != null ? scale.find((s) => s.value === option) : null

  const submit = async () => {
    if (!selected) return
    try {
      await createEntry.mutateAsync({
        mood: selected.score,
        intensity,
        tags: selectedTags,
        weather,
        sleepHours,
        note: note.trim() || null,
      })
      toast.success("Check-in saved", { description: "Thanks for taking a moment for yourself." })
      onOpenChange(false)
    } catch (err) {
      toast.error("Couldn't save", { description: getErrorMessage(err) })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" />
            Quick check-in
          </DialogTitle>
          <DialogDescription>How are you feeling right now?</DialogDescription>
        </DialogHeader>

        {/* Mood scale */}
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${scale.length}, minmax(0, 1fr))` }}>
          {scale.map((m) => {
            const active = option === m.value
            return (
              <button
                key={m.value}
                onClick={() => setOption(m.value)}
                className={cn(
                  "group flex flex-col items-center gap-1.5 rounded-2xl border-2 p-2 transition-all sm:p-3",
                  active ? "scale-[1.03] shadow-md" : "border-transparent hover:bg-muted",
                )}
                style={active ? { borderColor: moodColor(m.score), backgroundColor: `color-mix(in oklch, ${moodColor(m.score)} 16%, transparent)` } : undefined}
              >
                <span className="text-2xl transition-transform group-hover:scale-110 sm:text-3xl">
                  {m.emoji}
                </span>
                <span className="text-[0.7rem] font-medium text-muted-foreground sm:text-xs">
                  {m.label}
                </span>
              </button>
            )
          })}
        </div>

        <AnimatePresence>
          {selected ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-6 overflow-hidden"
            >
              {/* Intensity */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <Label>Intensity</Label>
                  <span className="text-sm font-medium tabular-nums text-muted-foreground">
                    {intensity}/10
                  </span>
                </div>
                <Slider
                  value={[intensity]}
                  onValueChange={(v) => setIntensity(v[0])}
                  min={1}
                  max={10}
                  step={1}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Subtle</span>
                  <span>Overwhelming</span>
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-3">
                <Label>What's shaping it?</Label>
                <div className="flex flex-wrap gap-2">
                  {tagPalette.map((t) => {
                    const active = selectedTags.includes(t.label)
                    return (
                      <button key={t.label} onClick={() => toggleTag(t.label)}>
                        <Badge
                          variant={active ? "default" : "outline"}
                          className={cn(
                            "cursor-pointer px-3 py-1.5 text-xs transition-all",
                            active ? "" : "hover:border-primary/50",
                          )}
                        >
                          {active ? <Check className="size-3" /> : null}
                          {t.label}
                        </Badge>
                      </button>
                    )
                  })}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={customTag}
                    onChange={(e) => setCustomTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        void addCustomTag()
                      }
                    }}
                    placeholder="Add your own tag…"
                    className="h-9"
                  />
                  <Button type="button" variant="outline" size="icon" className="size-9" onClick={addCustomTag}>
                    <Plus className="size-4" />
                  </Button>
                </div>
              </div>

              {/* Context: weather + sleep */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-3">
                  <Label>Weather</Label>
                  <div className="flex flex-wrap gap-2">
                    {WEATHER_OPTIONS.map((w) => {
                      const Icon = w.icon
                      const active = weather === w.value
                      return (
                        <button
                          key={w.value}
                          onClick={() => setWeather(active ? null : w.value)}
                          className={cn(
                            "flex size-10 items-center justify-center rounded-xl border transition-all",
                            active
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border text-muted-foreground hover:bg-muted",
                          )}
                          title={w.label}
                        >
                          <Icon className="size-4" />
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="gap-1.5">
                      <Moon className="size-3.5" /> Sleep
                    </Label>
                    <span className="text-sm font-medium tabular-nums text-muted-foreground">
                      {sleepHours.toFixed(1)}h
                    </span>
                  </div>
                  <Slider
                    value={[sleepHours]}
                    onValueChange={(v) => setSleepHours(v[0])}
                    min={0}
                    max={12}
                    step={0.5}
                  />
                </div>
              </div>

              {/* Journal */}
              <div className="space-y-3">
                <Label>Reflection (optional)</Label>
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="What happened? What are you grateful for? Let it out…"
                  className="min-h-24"
                />
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            <X className="size-4" /> Cancel
          </Button>
          <Button onClick={submit} disabled={!selected || createEntry.isPending} size="lg">
            {createEntry.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Check className="size-4" />
            )}
            Save check-in
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

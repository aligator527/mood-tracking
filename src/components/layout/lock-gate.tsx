import * as React from "react"
import { motion } from "framer-motion"
import { Fingerprint, ShieldCheck, Delete } from "lucide-react"
import { useAppLock } from "@/hooks/use-app-lock"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function LockGate({ children }: { children: React.ReactNode }) {
  const { config, locked, verifyPin, unlockBiometric } = useAppLock()
  const [pin, setPin] = React.useState("")
  const [error, setError] = React.useState(false)

  const tryBiometric = React.useCallback(async () => {
    const ok = await unlockBiometric()
    if (!ok) setError(true)
  }, [unlockBiometric])

  React.useEffect(() => {
    if (locked && config.biometric) void tryBiometric()
  }, [locked, config.biometric, tryBiometric])

  if (!locked) return <>{children}</>

  const submit = async (value: string) => {
    const ok = await verifyPin(value)
    if (!ok) {
      setError(true)
      setPin("")
      setTimeout(() => setError(false), 600)
    }
  }

  const press = (digit: string) => {
    if (pin.length >= 6) return
    const next = pin + digit
    setPin(next)
    if (next.length >= 4 && config.pinHash) void submit(next)
  }

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 aura-bg px-6">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex flex-col items-center gap-3 text-center"
      >
        <div className="flex size-16 items-center justify-center rounded-3xl bg-primary/15 text-primary">
          <ShieldCheck className="size-8" />
        </div>
        <h1 className="text-xl font-semibold">Aura is locked</h1>
        <p className="max-w-xs text-sm text-muted-foreground">
          Your reflections are private. Unlock to continue.
        </p>
      </motion.div>

      {config.pinHash ? (
        <motion.div
          animate={error ? { x: [-8, 8, -6, 6, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center gap-6"
        >
          <div className="flex gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  "size-3 rounded-full border-2 transition-colors",
                  i < pin.length ? "bg-primary border-primary" : "border-muted-foreground/40",
                )}
              />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
              <button
                key={d}
                onClick={() => press(d)}
                className="size-16 rounded-2xl glass text-xl font-medium transition-transform active:scale-95 hover:bg-card"
              >
                {d}
              </button>
            ))}
            <button
              onClick={() => config.biometric && tryBiometric()}
              className="flex size-16 items-center justify-center rounded-2xl text-muted-foreground transition-transform active:scale-95"
            >
              {config.biometric ? <Fingerprint className="size-6" /> : null}
            </button>
            <button
              onClick={() => press("0")}
              className="size-16 rounded-2xl glass text-xl font-medium transition-transform active:scale-95 hover:bg-card"
            >
              0
            </button>
            <button
              onClick={() => setPin((p) => p.slice(0, -1))}
              className="flex size-16 items-center justify-center rounded-2xl text-muted-foreground transition-transform active:scale-95"
            >
              <Delete className="size-6" />
            </button>
          </div>
        </motion.div>
      ) : (
        <Button size="lg" onClick={tryBiometric} className="gap-2">
          <Fingerprint className="size-5" />
          Unlock with biometrics
        </Button>
      )}
    </div>
  )
}

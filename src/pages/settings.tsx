import * as React from "react"
import { useNavigate } from "react-router-dom"
import {
  Bell,
  Download,
  Fingerprint,
  Gauge,
  Loader2,
  Lock,
  Moon,
  Palette,
  ShieldCheck,
  Sun,
  Trash2,
  User as UserIcon,
} from "lucide-react"
import { toast } from "sonner"
import { useAuth, persistProfile } from "@/hooks/use-auth"
import { useAppLock } from "@/hooks/use-app-lock"
import { useTheme } from "@/components/theme-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  deleteAccount,
  disableMfa,
  downloadExport,
  enableMfa,
  getErrorMessage,
  setupMfa,
  type MfaSetup,
} from "@/lib/api"
import { getMoodScale } from "@/lib/moods"
import { cn } from "@/lib/utils"

export function SettingsPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Settings</h1>
        <p className="text-sm text-muted-foreground">Tune Aura to fit your practice.</p>
      </div>

      <ProfileSection />
      <PreferencesSection />
      <AppearanceSection />
      <SecuritySection />
      <DataSection
        onDeleted={async () => {
          await logout()
          navigate("/")
        }}
      />
    </div>
  )
}

function SectionCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof UserIcon
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className="size-4 text-primary" /> {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function ProfileSection() {
  const { user, setUser } = useAuth()
  const [name, setName] = React.useState(user?.name ?? "")
  const [saving, setSaving] = React.useState(false)

  const save = async () => {
    setSaving(true)
    try {
      const updated = await persistProfile({ name })
      setUser(updated)
      toast.success("Profile updated")
    } catch (err) {
      toast.error("Couldn't save", { description: getErrorMessage(err) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <SectionCard icon={UserIcon} title="Profile" description="Your basic account details.">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-2">
          <Label htmlFor="name">Display name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="flex-1 space-y-2">
          <Label>Email</Label>
          <Input value={user?.email ?? ""} disabled />
        </div>
        <Button onClick={save} disabled={saving || name === user?.name}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : null}
          Save
        </Button>
      </div>
    </SectionCard>
  )
}

function PreferencesSection() {
  const { user, setUser } = useAuth()
  const [busy, setBusy] = React.useState(false)

  const update = async (patch: Parameters<typeof persistProfile>[0]) => {
    setBusy(true)
    try {
      const updated = await persistProfile(patch)
      setUser(updated)
    } catch (err) {
      toast.error("Couldn't save", { description: getErrorMessage(err) })
    } finally {
      setBusy(false)
    }
  }

  if (!user) return null

  return (
    <SectionCard icon={Gauge} title="Tracking preferences" description="How and when you reflect.">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Mood scale</p>
            <p className="text-xs text-muted-foreground">Granularity of your check-ins.</p>
          </div>
          <div className="flex rounded-lg border border-border p-1">
            {([5, 7] as const).map((s) => (
              <button
                key={s}
                disabled={busy}
                onClick={() => update({ preferredScale: s })}
                className={cn(
                  "rounded-md px-3 py-1 text-sm font-medium transition-colors",
                  user.preferredScale === s
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {s}-pt
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1">
          {getMoodScale(user.preferredScale).map((m) => (
            <span key={m.value} className="text-xl">
              {m.emoji}
            </span>
          ))}
        </div>

        <Separator />

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Bell className="size-4 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Reminder frequency</p>
              <p className="text-xs text-muted-foreground">Gentle nudges to check in.</p>
            </div>
          </div>
          <Select
            value={user.reminderFrequency}
            onValueChange={(v) => update({ reminderFrequency: v as typeof user.reminderFrequency })}
          >
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="off">Off</SelectItem>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="twice_daily">Twice daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {user.reminderFrequency !== "off" ? (
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-medium">Reminder time</p>
            <Input
              type="time"
              value={user.reminderTime}
              onChange={(e) => update({ reminderTime: e.target.value })}
              className="w-36"
            />
          </div>
        ) : null}

        <Separator />

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Weekly digest</p>
            <p className="text-xs text-muted-foreground">A summary of your week's mood.</p>
          </div>
          <Switch
            checked={user.weeklyDigest}
            onCheckedChange={(v) => update({ weeklyDigest: v })}
            disabled={busy}
          />
        </div>
      </div>
    </SectionCard>
  )
}

function AppearanceSection() {
  const { theme, setTheme } = useTheme()
  const options = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Palette },
  ] as const
  return (
    <SectionCard icon={Palette} title="Appearance" description="Choose what feels calm to you.">
      <div className="grid grid-cols-3 gap-3">
        {options.map((o) => (
          <button
            key={o.value}
            onClick={() => setTheme(o.value)}
            className={cn(
              "flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all",
              theme === o.value ? "border-primary bg-primary/5" : "border-border hover:bg-muted",
            )}
          >
            <o.icon className="size-5" />
            <span className="text-sm font-medium">{o.label}</span>
          </button>
        ))}
      </div>
    </SectionCard>
  )
}

function SecuritySection() {
  const { user, setUser } = useAuth()
  const lock = useAppLock()
  const [mfaSetup, setMfaSetup] = React.useState<MfaSetup | null>(null)
  const [code, setCode] = React.useState("")
  const [verifying, setVerifying] = React.useState(false)
  const [pinDialog, setPinDialog] = React.useState(false)
  const [pin, setPin] = React.useState("")

  const startMfa = async () => {
    try {
      const setup = await setupMfa()
      setMfaSetup(setup)
    } catch (err) {
      toast.error("Couldn't start MFA", { description: getErrorMessage(err) })
    }
  }

  const confirmMfa = async () => {
    setVerifying(true)
    try {
      const updated = await enableMfa(code)
      setUser(updated)
      setMfaSetup(null)
      setCode("")
      toast.success("Two-factor authentication enabled")
    } catch (err) {
      toast.error("Verification failed", { description: getErrorMessage(err) })
    } finally {
      setVerifying(false)
    }
  }

  const turnOffMfa = async () => {
    try {
      const updated = await disableMfa()
      setUser(updated)
      toast.success("Two-factor authentication disabled")
    } catch (err) {
      toast.error("Couldn't disable", { description: getErrorMessage(err) })
    }
  }

  const savePin = async () => {
    if (pin.length < 4) {
      toast.error("PIN must be at least 4 digits")
      return
    }
    await lock.enablePin(pin)
    setPin("")
    setPinDialog(false)
    toast.success("App lock enabled")
  }

  const enableBio = async () => {
    const ok = await lock.enableBiometric()
    if (ok) toast.success("Biometric unlock enabled")
    else toast.error("Biometric setup was cancelled or unavailable")
  }

  if (!user) return null

  return (
    <SectionCard icon={ShieldCheck} title="Security & privacy" description="Protect your reflections.">
      <div className="space-y-5">
        {/* MFA */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Lock className="size-4 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Two-factor authentication</p>
              <p className="text-xs text-muted-foreground">
                {user.mfaEnabled ? "Enabled via authenticator app" : "Add a second step at login"}
              </p>
            </div>
          </div>
          {user.mfaEnabled ? (
            <Button variant="destructive" onClick={turnOffMfa}>
              Disable
            </Button>
          ) : (
            <Button variant="outline" onClick={startMfa}>
              Set up
            </Button>
          )}
        </div>

        <Separator />

        {/* App lock */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Fingerprint className="size-4 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">App lock</p>
              <p className="text-xs text-muted-foreground">
                {lock.config.enabled ? "Locked with a PIN" : "Require a PIN to open Aura"}
              </p>
            </div>
          </div>
          {lock.config.enabled ? (
            <Button variant="destructive" onClick={lock.disableLock}>
              Turn off
            </Button>
          ) : (
            <Button variant="outline" onClick={() => setPinDialog(true)}>
              Set PIN
            </Button>
          )}
        </div>

        {lock.config.enabled && lock.biometricAvailable ? (
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 pl-6">
              <div>
                <p className="text-sm font-medium">Biometric unlock</p>
                <p className="text-xs text-muted-foreground">Use Face ID / fingerprint to unlock.</p>
              </div>
            </div>
            {lock.config.biometric ? (
              <span className="text-sm text-muted-foreground">Enabled</span>
            ) : (
              <Button variant="outline" onClick={enableBio}>
                Enable
              </Button>
            )}
          </div>
        ) : null}
      </div>

      {/* MFA setup dialog */}
      <Dialog open={!!mfaSetup} onOpenChange={(o) => !o && setMfaSetup(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set up two-factor authentication</DialogTitle>
            <DialogDescription>
              Scan the QR code with an authenticator app, then enter the 6-digit code.
            </DialogDescription>
          </DialogHeader>
          {mfaSetup ? (
            <div className="flex flex-col items-center gap-4">
              <img
                src={mfaSetup.qr}
                alt="MFA QR code"
                className="size-48 rounded-xl border border-border bg-white p-2"
              />
              <code className="rounded-lg bg-muted px-3 py-1.5 text-xs break-all">{mfaSetup.secret}</code>
              <Input
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="text-center text-lg tracking-[0.4em]"
              />
              <Button onClick={confirmMfa} className="w-full" disabled={verifying || code.length < 6}>
                {verifying ? <Loader2 className="size-4 animate-spin" /> : null}
                Verify & enable
              </Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* PIN dialog */}
      <Dialog open={pinDialog} onOpenChange={setPinDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Set an app-lock PIN</DialogTitle>
            <DialogDescription>Choose a 4–6 digit PIN to unlock Aura.</DialogDescription>
          </DialogHeader>
          <Input
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="••••"
            className="text-center text-2xl tracking-[0.5em]"
          />
          <Button onClick={savePin} disabled={pin.length < 4}>
            Enable app lock
          </Button>
        </DialogContent>
      </Dialog>
    </SectionCard>
  )
}

function DataSection({ onDeleted }: { onDeleted: () => Promise<void> }) {
  const [confirm, setConfirm] = React.useState(false)
  const [busy, setBusy] = React.useState(false)

  const exportData = async (format: "json" | "csv") => {
    try {
      await downloadExport(format)
      toast.success(`Exported as ${format.toUpperCase()}`)
    } catch (err) {
      toast.error("Export failed", { description: getErrorMessage(err) })
    }
  }

  const remove = async () => {
    setBusy(true)
    try {
      await deleteAccount()
      toast.success("Account deleted")
      await onDeleted()
    } catch (err) {
      toast.error("Couldn't delete account", { description: getErrorMessage(err) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <SectionCard icon={Download} title="Your data" description="Export or remove your data at any time.">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => exportData("csv")} className="gap-2">
          <Download className="size-4" /> Export CSV
        </Button>
        <Button variant="outline" onClick={() => exportData("json")} className="gap-2">
          <Download className="size-4" /> Export JSON
        </Button>
      </div>

      <Separator className="my-5" />

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-destructive">Delete account</p>
          <p className="text-xs text-muted-foreground">Permanently erase your account and all entries.</p>
        </div>
        <Button variant="destructive" onClick={() => setConfirm(true)} className="gap-2">
          <Trash2 className="size-4" /> Delete
        </Button>
      </div>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete your account?</DialogTitle>
            <DialogDescription>
              This cannot be undone. All your check-ins and insights will be permanently removed.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirm(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={remove} disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              Delete forever
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </SectionCard>
  )
}

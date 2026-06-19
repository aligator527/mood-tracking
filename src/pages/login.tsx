import * as React from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowLeft, KeyRound, Loader2, ShieldCheck } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getErrorMessage } from "@/lib/api"
import { AuthShell } from "@/components/auth-shell"

export function LoginPage() {
  const { login, completeMfa } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [loading, setLoading] = React.useState(false)

  const [mfaToken, setMfaToken] = React.useState<string | null>(null)
  const [code, setCode] = React.useState("")

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await login(email, password)
      if (res.mfaRequired && res.mfaToken) {
        setMfaToken(res.mfaToken)
      } else {
        navigate("/app")
      }
    } catch (err) {
      toast.error("Sign in failed", { description: getErrorMessage(err) })
    } finally {
      setLoading(false)
    }
  }

  const onVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!mfaToken) return
    setLoading(true)
    try {
      await completeMfa(mfaToken, code)
      navigate("/app")
    } catch (err) {
      toast.error("Verification failed", { description: getErrorMessage(err) })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title={mfaToken ? "Two-factor verification" : "Welcome back"}
      subtitle={
        mfaToken
          ? "Enter the 4-6-digit code from your authenticator app."
          : "Log in to continue your reflection practice."
      }
    >
      {mfaToken ? (
        <motion.form
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          onSubmit={onVerifyMfa}
          className="space-y-5"
        >
          <div className="flex justify-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ShieldCheck className="size-7" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="code">Authentication code</Label>
            <Input
              id="code"
              inputMode="numeric"
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="123456"
              className="text-center text-lg tracking-[0.4em]"
            />
          </div>
          <Button type="submit" className="w-full" size="lg" disabled={loading || code.length < 4}>
            {loading ? <Loader2 className="size-4 animate-spin" /> : null}
            Verify & continue
          </Button>
          <button
            type="button"
            onClick={() => setMfaToken(null)}
            className="flex w-full items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" /> Back to login
          </button>
        </motion.form>
      ) : (
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
            Log in
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            New to Aura?{" "}
            <Link to="/register" className="font-medium text-primary hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  )
}

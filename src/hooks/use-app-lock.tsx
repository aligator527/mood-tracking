import * as React from "react"

// Privacy "app lock": a local gate over the app secured by a PIN and/or a
// platform authenticator (Face ID / fingerprint via WebAuthn). This is a
// client-side convenience lock, layered on top of server-side auth.

interface LockConfig {
  enabled: boolean
  pinHash?: string
  biometric?: boolean
  credentialId?: string
}

interface AppLockContextValue {
  config: LockConfig
  locked: boolean
  biometricAvailable: boolean
  enablePin: (pin: string) => Promise<void>
  disableLock: () => void
  enableBiometric: () => Promise<boolean>
  verifyPin: (pin: string) => Promise<boolean>
  unlockBiometric: () => Promise<boolean>
  lock: () => void
}

const STORAGE_KEY = "aura-applock"
const AppLockContext = React.createContext<AppLockContextValue | undefined>(undefined)

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

function loadConfig(): LockConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as LockConfig
  } catch {
    /* ignore */
  }
  return { enabled: false }
}

export function AppLockProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = React.useState<LockConfig>(loadConfig)
  const [locked, setLocked] = React.useState<boolean>(() => loadConfig().enabled)
  const [biometricAvailable, setBiometricAvailable] = React.useState(false)

  React.useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.PublicKeyCredential &&
      typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === "function"
    ) {
      window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
        .then(setBiometricAvailable)
        .catch(() => setBiometricAvailable(false))
    }
  }, [])

  const persist = React.useCallback((next: LockConfig) => {
    setConfig(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }, [])

  const enablePin = React.useCallback(
    async (pin: string) => {
      persist({ ...config, enabled: true, pinHash: await sha256(pin) })
    },
    [config, persist],
  )

  const disableLock = React.useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setConfig({ enabled: false })
    setLocked(false)
  }, [])

  const verifyPin = React.useCallback(
    async (pin: string) => {
      if (!config.pinHash) return false
      const ok = (await sha256(pin)) === config.pinHash
      if (ok) setLocked(false)
      return ok
    },
    [config.pinHash],
  )

  const enableBiometric = React.useCallback(async () => {
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32))
      const userId = crypto.getRandomValues(new Uint8Array(16))
      const credential = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: "Aura Mood" },
          user: { id: userId, name: "aura-user", displayName: "Aura User" },
          pubKeyCredParams: [
            { type: "public-key", alg: -7 },
            { type: "public-key", alg: -257 },
          ],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "required",
          },
          timeout: 60000,
        },
      })) as PublicKeyCredential | null
      if (!credential) return false
      const id = btoa(String.fromCharCode(...new Uint8Array(credential.rawId)))
      persist({ ...config, enabled: true, biometric: true, credentialId: id })
      return true
    } catch {
      return false
    }
  }, [config, persist])

  const unlockBiometric = React.useCallback(async () => {
    if (!config.credentialId) return false
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32))
      const rawId = Uint8Array.from(atob(config.credentialId), (c) => c.charCodeAt(0))
      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: [{ type: "public-key", id: rawId }],
          userVerification: "required",
          timeout: 60000,
        },
      })
      if (assertion) {
        setLocked(false)
        return true
      }
      return false
    } catch {
      return false
    }
  }, [config.credentialId])

  const lock = React.useCallback(() => {
    if (config.enabled) setLocked(true)
  }, [config.enabled])

  const value = React.useMemo<AppLockContextValue>(
    () => ({
      config,
      locked,
      biometricAvailable,
      enablePin,
      disableLock,
      enableBiometric,
      verifyPin,
      unlockBiometric,
      lock,
    }),
    [
      config,
      locked,
      biometricAvailable,
      enablePin,
      disableLock,
      enableBiometric,
      verifyPin,
      unlockBiometric,
      lock,
    ],
  )

  return <AppLockContext.Provider value={value}>{children}</AppLockContext.Provider>
}

 
export function useAppLock(): AppLockContextValue {
  const ctx = React.useContext(AppLockContext)
  if (!ctx) throw new Error("useAppLock must be used within AppLockProvider")
  return ctx
}

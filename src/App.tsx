import { lazy, Suspense } from "react"
import { Navigate, Route, Routes } from "react-router-dom"
import { useAuth } from "@/hooks/use-auth"
import { AppLayout } from "@/components/layout/app-layout"
import { Loader } from "@/components/loader"

const LandingPage = lazy(() => import("@/pages/landing").then((m) => ({ default: m.LandingPage })))
const LoginPage = lazy(() => import("@/pages/login").then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => import("@/pages/register").then((m) => ({ default: m.RegisterPage })))
const OnboardingPage = lazy(() =>
  import("@/pages/onboarding").then((m) => ({ default: m.OnboardingPage })),
)
const DashboardPage = lazy(() =>
  import("@/pages/dashboard").then((m) => ({ default: m.DashboardPage })),
)
const AnalyticsPage = lazy(() =>
  import("@/pages/analytics").then((m) => ({ default: m.AnalyticsPage })),
)
const SettingsPage = lazy(() => import("@/pages/settings").then((m) => ({ default: m.SettingsPage })))

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return <Loader fullscreen />
  }

  return (
    <Suspense fallback={<Loader fullscreen />}>
      <Routes>
        <Route path="/" element={user ? <Navigate to="/app" replace /> : <LandingPage />} />
        <Route path="/login" element={user ? <Navigate to="/app" replace /> : <LoginPage />} />
        <Route path="/register" element={user ? <Navigate to="/app" replace /> : <RegisterPage />} />

        <Route
          path="/onboarding"
          element={
            !user ? (
              <Navigate to="/login" replace />
            ) : user.onboarded ? (
              <Navigate to="/app" replace />
            ) : (
              <OnboardingPage />
            )
          }
        />

        <Route
          path="/app"
          element={
            !user ? (
              <Navigate to="/login" replace />
            ) : !user.onboarded ? (
              <Navigate to="/onboarding" replace />
            ) : (
              <AppLayout />
            )
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default App

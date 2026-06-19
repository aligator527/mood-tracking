import * as React from "react"
import { NavLink, Outlet, useNavigate, useOutletContext } from "react-router-dom"
import { motion } from "framer-motion"
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  Moon,
  Plus,
  Settings,
  Sun,
  User as UserIcon,
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoodLogDialog } from "@/components/mood/mood-log-dialog"
import { LockGate } from "@/components/layout/lock-gate"
import { cn } from "@/lib/utils"

interface LayoutContext {
  openLog: () => void
}

 
export function useLayout(): LayoutContext {
  return useOutletContext<LayoutContext>()
}

const NAV = [
  { to: "/app", label: "Today", icon: LayoutDashboard, end: true },
  { to: "/app/analytics", label: "Insights", icon: BarChart3, end: false },
  { to: "/app/settings", label: "Settings", icon: Settings, end: false },
]

function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function AppLayout() {
  const { user, logout } = useAuth()
  const { resolvedTheme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [logOpen, setLogOpen] = React.useState(false)

  const handleLogout = async () => {
    await logout()
    navigate("/")
  }

  return (
    <LockGate>
      <div className="min-h-screen bg-background">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border/60 bg-sidebar p-5 lg:flex">
          <div className="flex items-center gap-2 px-2">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <span className="text-lg font-semibold">A</span>
            </div>
            <span className="text-lg font-semibold tracking-tight">Aura</span>
          </div>

          <Button onClick={() => setLogOpen(true)} size="lg" className="mt-7 w-full justify-start gap-2">
            <Plus className="size-4" /> New check-in
          </Button>

          <nav className="mt-6 flex flex-col gap-1">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )
                }
              >
                <item.icon className="size-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto flex items-center justify-between rounded-xl border border-border/60 p-2">
            <div className="flex items-center gap-2 overflow-hidden">
              <Avatar>
                <AvatarFallback>{initials(user?.name ?? "A")}</AvatarFallback>
              </Avatar>
              <div className="overflow-hidden">
                <p className="truncate text-sm font-medium">{user?.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} title="Log out">
              <LogOut className="size-4" />
            </Button>
          </div>
        </aside>

        {/* Top bar (mobile) */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border/60 bg-background/80 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <span className="font-semibold">A</span>
            </div>
            <span className="font-semibold">Aura</span>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Avatar className="size-7">
                    <AvatarFallback className="text-xs">{initials(user?.name ?? "A")}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{user?.name}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/app/settings")}>
                  <UserIcon /> Account
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                  <LogOut /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Desktop theme toggle (floating top-right) */}
        <div className="fixed top-5 right-6 z-30 hidden lg:block">
          <Button variant="outline" size="icon" onClick={toggleTheme} className="rounded-full">
            {resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        </div>

        {/* Main content */}
        <main className="lg:pl-64">
          <div className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6 sm:px-6 lg:pb-12 lg:pt-10">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Outlet context={{ openLog: () => setLogOpen(true) } satisfies LayoutContext} />
            </motion.div>
          </div>
        </main>

        {/* Mobile bottom nav */}
        <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-border/60 bg-background/90 px-2 py-2 backdrop-blur lg:hidden">
          {NAV.slice(0, 1).map((item) => (
            <MobileNav key={item.to} {...item} />
          ))}
          <button
            onClick={() => setLogOpen(true)}
            className="flex size-14 -translate-y-3 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform active:scale-95"
          >
            <Plus className="size-6" />
          </button>
          {NAV.slice(1).map((item) => (
            <MobileNav key={item.to} {...item} />
          ))}
        </nav>

        <MoodLogDialog open={logOpen} onOpenChange={setLogOpen} />
      </div>
    </LockGate>
  )
}

function MobileNav({
  to,
  label,
  icon: Icon,
  end,
}: {
  to: string
  label: string
  icon: typeof LayoutDashboard
  end: boolean
}) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          "flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[0.7rem] font-medium transition-colors",
          isActive ? "text-primary" : "text-muted-foreground",
        )
      }
    >
      <Icon className="size-5" />
      {label}
    </NavLink>
  )
}

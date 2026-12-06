import { NavLink } from "react-router-dom"
import { Fish, Images, Map, Sailboat, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

const items = [
  { to: "/", label: "Map", icon: Map, end: true },
  { to: "/advisor", label: "Advisor", icon: Sparkles },
  { to: "/feed", label: "Catches", icon: Images },
  { to: "/log", label: "Log catch", icon: Fish },
  { to: "/trips", label: "Trips", icon: Sailboat },
]

export function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="sticky bottom-0 z-20 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur supports-[backdrop-filter]:bg-card/85"
    >
      <ul className="grid grid-cols-5">
        {items.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                  isActive && "text-primary",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      "grid h-8 w-12 place-items-center rounded-full transition-colors",
                      isActive && "bg-secondary",
                    )}
                  >
                    <Icon className="size-5" strokeWidth={isActive ? 2.4 : 2} aria-hidden="true" />
                  </span>
                  <span className={cn(isActive && "font-bold")}>{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

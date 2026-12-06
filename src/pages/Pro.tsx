import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Check, X } from "lucide-react"
import { toast } from "sonner"
import { LogoMark } from "@/components/app/Logo"
import { ProBadge } from "@/components/app/ProBadge"
import { Scene } from "@/components/app/Scene"
import { photos } from "@/data/photos"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

const perks = [
  "Exact hot zones from the last 72 hours",
  "AI Lure Advisor for every spot",
  "Bite Alerts for your saved spots",
  "Offline maps, tides and forecasts",
  "No ads",
]

const plans = [
  { v: "yearly", t: "Yearly", s: "₱1,190/year · save 33%", best: true },
  { v: "monthly", t: "Monthly", s: "₱149/month" },
]

export default function Pro() {
  const navigate = useNavigate()
  const [plan, setPlan] = useState("yearly")
  return (
    <div className="pb-8">
      <Scene variant="dawn" photo={photos.dawnCast} width={440} height={288} priority className="h-72">
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" aria-hidden="true" />
        <Button variant="outline" size="icon" aria-label="Close" onClick={() => navigate(-1)} className="absolute top-4 right-4 border-0 bg-card/90 backdrop-blur">
          <X className="size-5" />
        </Button>
        <div className="absolute bottom-8 left-5 flex items-center gap-2">
          <LogoMark className="size-11 shadow-lg" />
          <ProBadge className="h-7 px-3 text-xs" label="KAGAT PRO" />
        </div>
      </Scene>
      <div className="space-y-5 px-5 pt-5">
        <div>
          <h1 className="text-[1.75rem] leading-tight font-extrabold">Fish smarter with Pro</h1>
          <p className="text-muted-foreground">Try free for 7 days. Cancel anytime.</p>
        </div>
        <ul className="space-y-2.5">
          {perks.map((p) => (
            <li key={p} className="flex items-center gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
              </span>
              {p}
            </li>
          ))}
        </ul>
        <RadioGroup value={plan} onValueChange={setPlan} aria-label="Choose a plan" className="gap-3">
          {plans.map((p) => (
            <Label
              key={p.v}
              htmlFor={p.v}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-2xl border-2 bg-card p-4 transition-colors",
                plan === p.v ? "border-primary bg-secondary/60" : "border-border",
              )}
            >
              <RadioGroupItem id={p.v} value={p.v} className="size-5" />
              <span className="flex-1">
                <span className="block text-lg font-extrabold">{p.t}</span>
                <span className="tabular text-sm font-normal text-muted-foreground">{p.s}</span>
              </span>
              {p.best && <span className="rounded-full bg-hot px-2.5 py-1 text-[0.6875rem] font-extrabold tracking-wide text-hot-foreground">BEST VALUE</span>}
            </Label>
          ))}
        </RadioGroup>
        <Button size="lg" className="w-full" onClick={() => toast.success("Your 7-day Pro trial has started")}>
          Start 7-day free trial
        </Button>
        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          Billed through Google Play or the App Store after the trial. We remind you 2 days before. Manage or cancel in Settings.
        </p>
        <div className="flex justify-center gap-2 text-sm">
          {["Restore purchase", "Terms", "Privacy"].map((l) => (
            <Button key={l} variant="link" className="h-11 px-2">{l}</Button>
          ))}
          <Button variant="link" className="h-11 px-2" asChild>
            <Link to="/credits">Photo credits</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

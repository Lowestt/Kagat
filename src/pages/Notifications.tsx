import { useState } from "react"
import { Link } from "react-router-dom"
import { CalendarCheck, Crown, Flame, Settings, Wallet } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { BiteScore } from "@/components/app/BiteScore"
import { Notice } from "@/components/app/Notice"
import { PageHeader } from "@/components/app/PageHeader"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

type Item = { cat: "Fishing" | "Trips" | "Social"; title: string; body: string; time: string; icon?: LucideIcon; score?: number; tone?: string; group: "Today" | "Earlier"; unread?: boolean; to?: string }

const items: Item[] = [
  { cat: "Fishing", group: "Today", score: 86, title: "Bite Alert: Calatagan Point", body: "Score 86 tomorrow, 5:40–7:30 AM. Rising tide at dawn.", time: "8:00 PM", unread: true, to: "/spot/calatagan-point" },
  { cat: "Trips", group: "Today", icon: CalendarCheck, tone: "bg-secondary text-primary", title: "Booking confirmed", body: "Bangka trip, Sat Dec 6, 5:00 AM. Meeting point inside.", time: "3:12 PM", unread: true, to: "/trips" },
  { cat: "Fishing", group: "Today", icon: Flame, tone: "bg-hot-soft text-hot", title: "Hot bite nearby", body: "Talakitok biting 6 km away. 4 catches in 3 hours.", time: "6:40 AM" },
  { cat: "Trips", group: "Earlier", icon: Wallet, tone: "bg-success/10 text-success", title: "Refund issued: ₱2,380", body: "Trip cancelled for weather. Back to your GCash.", time: "Mon" },
  { cat: "Social", group: "Earlier", icon: Crown, tone: "bg-pro/20 text-pro-foreground", title: "Pro trial ends Friday", body: "Keep Bite Alerts for ₱149/month.", time: "Sun", to: "/pro" },
]

export default function Notifications() {
  const [tab, setTab] = useState("All")
  const list = items.filter((i) => tab === "All" || i.cat === tab)
  return (
    <div className="pb-8">
      <PageHeader
        title="Notifications"
        back
        action={
          <Button variant="outline" size="icon" aria-label="Notification settings" asChild>
            <Link to="/notifications/settings"><Settings className="size-5" /></Link>
          </Button>
        }
      />
      <div className="space-y-4 px-5">
        <ToggleGroup type="single" value={tab} onValueChange={(v) => v && setTab(v)} aria-label="Filter notifications" className="justify-start gap-2">
          {["All", "Fishing", "Trips", "Social"].map((t) => (
            <ToggleGroupItem key={t} value={t} className="h-10 rounded-full border bg-card px-4 data-[state=on]:border-deep data-[state=on]:bg-deep data-[state=on]:text-deep-foreground dark:data-[state=on]:border-primary dark:data-[state=on]:bg-primary dark:data-[state=on]:text-primary-foreground">
              {t}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <Notice title={<><span className="text-xs tracking-widest uppercase">Safety · Now</span><br />Gale warning: west coast of Batangas</>}>
          Bangka trips not advised today. 2 saved spots paused.
        </Notice>

        {(["Today", "Earlier"] as const).map((g) => {
          const rows = list.filter((i) => i.group === g)
          if (!rows.length) return null
          return (
            <section key={g} aria-labelledby={`g-${g}`}>
              <h2 id={`g-${g}`} className="mb-1 text-xs font-bold tracking-widest text-muted-foreground uppercase">{g}</h2>
              <ul className="divide-y">
                {rows.map((n) => {
                  const Icon = n.icon
                  const inner = (
                    <div className="flex gap-3 py-4">
                      {n.score ? (
                        <BiteScore score={n.score} size="sm" shape="circle" className="size-11" />
                      ) : (
                        Icon && <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", n.tone)}><Icon className="size-5" aria-hidden="true" /></span>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold">{n.title}</span>
                          <span className="shrink-0 text-xs text-muted-foreground">{n.time}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{n.body}</p>
                      </div>
                      {n.unread && <span className="mt-2 size-2 shrink-0 rounded-full bg-hot" aria-label="Unread" />}
                    </div>
                  )
                  return <li key={n.title}>{n.to ? <Link to={n.to} className="block rounded-lg hover:bg-muted/50">{inner}</Link> : inner}</li>
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}

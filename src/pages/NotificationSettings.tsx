import { Lock } from "lucide-react"
import { PageHeader } from "@/components/app/PageHeader"
import { ProBadge } from "@/components/app/ProBadge"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"

type Row = { id: string; t: string; s?: string; locked?: boolean; pro?: boolean; on?: boolean }

const groups: { title: string; rows: Row[] }[] = [
  {
    title: "Safety",
    rows: [
      { id: "typhoon", t: "Typhoon and gale warnings", s: "Push + SMS · always on", locked: true },
      { id: "checkin", t: "Trip check-in", s: "SMS to family if you don't check in", locked: true },
    ],
  },
  {
    title: "Fishing",
    rows: [
      { id: "bite", t: "Bite Alerts", s: "When a saved spot scores 80+", pro: true, on: true },
      { id: "brief", t: "Daily fishing brief", s: "Every day at 8:00 PM", on: true },
      { id: "hot", t: "Hot bite nearby", s: "Within 10 km, for fish you follow", pro: true },
      { id: "tide", t: "Tide change reminder", s: "45 min before high or low tide" },
    ],
  },
  {
    title: "Trips, payments, community",
    rows: [
      { id: "book", t: "Bookings, receipts, refunds", s: "Push + email · always on", locked: true },
      { id: "social", t: "Likes, comments, followers", on: true },
      { id: "deals", t: "Deals and tournaments", s: "Max 2 per week" },
    ],
  },
]

export default function NotificationSettings() {
  return (
    <div className="pb-8">
      <PageHeader title="Notification settings" back />
      <div className="space-y-6 px-5">
        {groups.map((g) => (
          <section key={g.title} aria-labelledby={`s-${g.title}`}>
            <h2 id={`s-${g.title}`} className="mb-2 text-xs font-bold tracking-widest text-muted-foreground uppercase">{g.title}</h2>
            <Card className="gap-0 py-0">
              {g.rows.map((r, i) => (
                <div key={r.id}>
                  {i > 0 && <Separator />}
                  <div className="flex min-h-16 items-center gap-3 px-4 py-3">
                    <label htmlFor={r.id} className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 font-semibold">
                        {r.t} {r.pro && <ProBadge />}
                      </span>
                      {r.s && <span className="block text-sm text-muted-foreground">{r.s}</span>}
                    </label>
                    {r.locked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                        <Lock className="size-3.5" aria-hidden="true" /> Locked on
                      </span>
                    ) : (
                      <Switch id={r.id} defaultChecked={r.on} />
                    )}
                  </div>
                </div>
              ))}
            </Card>
          </section>
        ))}

        <Card className="flex-row items-center gap-3 px-4 py-3">
          <div className="flex-1">
            <div className="font-semibold">Quiet hours</div>
            <div className="text-sm text-muted-foreground">Safety alerts still come through</div>
          </div>
          <Select defaultValue="10-4">
            <SelectTrigger aria-label="Quiet hours" className="h-11! rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="off">Off</SelectItem>
              <SelectItem value="10-4">10 PM – 4 AM</SelectItem>
              <SelectItem value="9-3">9 PM – 3 AM</SelectItem>
            </SelectContent>
          </Select>
        </Card>
      </div>
    </div>
  )
}

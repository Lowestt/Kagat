import { useState } from "react"
import { CalendarDays, Clock, ListChecks, Wallet } from "lucide-react"
import { toast } from "sonner"
import { Notice } from "@/components/app/Notice"
import { PageHeader } from "@/components/app/PageHeader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export default function Captain() {
  const [req, setReq] = useState<"pending" | "accepted" | "declined">("pending")
  const upcoming = [
    { d: "Thu, Dec 4", n: "3 anglers", warn: true },
    { d: "Sat, Dec 6", n: "2 anglers", hide: req !== "accepted" },
    { d: "Sun, Dec 7", n: "1 angler" },
  ].filter((u) => !u.hide)

  return (
    <div className="flex min-h-full flex-col pb-6">
      <PageHeader eyebrow="Captain mode" title="Hi, Kap. Romy" back />
      <div className="flex-1 space-y-5 px-5">
        <div className="grid grid-cols-2 gap-3">
          <Card className="gap-1 bg-deep p-4 text-deep-foreground">
            <div className="text-[0.6875rem] font-bold tracking-wide uppercase opacity-75">Earned this month</div>
            <div className="tabular text-2xl font-extrabold">₱38,250</div>
            <div className="text-xs opacity-75">After commission</div>
          </Card>
          <Card className="gap-1 p-4">
            <div className="text-[0.6875rem] font-bold tracking-wide text-muted-foreground uppercase">Next payout</div>
            <div className="tabular text-2xl font-extrabold">₱12,600</div>
            <div className="text-xs text-muted-foreground">To GCash · Dec 8</div>
          </Card>
        </div>

        <section aria-labelledby="req" className="space-y-2">
          <h2 id="req" className="font-bold">New request</h2>
          {req === "pending" ? (
            <Card className="gap-3 border-2 border-primary p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="font-bold">Marco S. · 2 anglers</div>
                <span className="inline-flex items-center gap-1 text-sm font-bold text-destructive">
                  <Clock className="size-4" aria-hidden="true" /> 11 h left
                </span>
              </div>
              <p className="text-sm text-muted-foreground">Bangka trip · Sat, Dec 6 · 5:00–9:00 AM</p>
              <p className="text-sm">
                Paid ₱4,680 · you get <span className="font-bold">₱3,960</span> after 12% commission
              </p>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <Button variant="outline" size="lg" onClick={() => { setReq("declined"); toast("Request declined. Angler gets a full refund.") }}>Decline</Button>
                <Button size="lg" onClick={() => { setReq("accepted"); toast.success("Trip accepted. Angler notified.") }}>Accept</Button>
              </div>
            </Card>
          ) : (
            <Card className="p-4 text-sm text-muted-foreground" aria-live="polite">
              {req === "accepted" ? "Accepted. Marco S. has your meeting point." : "Declined. The angler was refunded."}
            </Card>
          )}
        </section>

        <Notice>Gale warning Thursday. Your Dec 4 trip can be cancelled for weather with a full refund to the angler.</Notice>

        <section aria-labelledby="up" className="space-y-2">
          <h2 id="up" className="font-bold">Upcoming trips</h2>
          <Card className="gap-0 py-0">
            {upcoming.map((u, i) => (
              <div key={u.d}>
                {i > 0 && <Separator />}
                <div className="flex items-center justify-between px-4 py-3.5">
                  <span>{u.d} · {u.n}</span>
                  {u.warn ? (
                    <Badge className="bg-warn text-warn-foreground border-warn-border">Weather risk</Badge>
                  ) : (
                    <Badge variant="secondary">Confirmed</Badge>
                  )}
                </div>
              </div>
            ))}
          </Card>
        </section>
      </div>

      <div className="grid grid-cols-3 gap-2 px-5 pt-6">
        {[
          { i: CalendarDays, t: "Calendar" },
          { i: ListChecks, t: "My listings" },
          { i: Wallet, t: "Payout info" },
        ].map(({ i: Icon, t }) => (
          <Button key={t} variant="outline" className="h-16 flex-col gap-1 text-xs">
            <Icon className="size-5" aria-hidden="true" /> {t}
          </Button>
        ))}
      </div>
    </div>
  )
}

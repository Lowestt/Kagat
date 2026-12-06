import { Link } from "react-router-dom"
import { Anchor, CalendarDays, Clock, Star, Users } from "lucide-react"
import { Notice } from "@/components/app/Notice"
import { PageHeader } from "@/components/app/PageHeader"
import { Scene } from "@/components/app/Scene"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { peso, trips } from "@/data/mock"
import { findOffer, fmtDate, loadBookings } from "@/lib/booking"
import { fmtTime } from "@/lib/conditions"

export default function Trips() {
  const [main, second] = trips
  const mine = loadBookings()
  return (
    <div className="pb-8">
      <PageHeader
        title="Fishing trips"
        action={
          <Button variant="outline" size="sm" className="rounded-full" asChild>
            <Link to="/captain"><Anchor /> Captain mode</Link>
          </Button>
        }
      />
      <p className="-mt-2 px-5 pb-4 text-sm text-muted-foreground">Local bangka captains and guides</p>

      <div className="space-y-4 px-5">
        <div className="grid grid-cols-[1.15fr_1fr_1fr] gap-1.5">
          {[
            { icon: CalendarDays, label: "Date", def: "sat", opts: [["sat", "Sat, Dec 6"], ["sun", "Sun, Dec 7"]] },
            { icon: Users, label: "Anglers", def: "2", opts: [["1", "1 angler"], ["2", "2 anglers"], ["4", "4 anglers"]] },
            { icon: Clock, label: "Length", def: "half", opts: [["half", "Half day"], ["full", "Full day"]] },
          ].map((f) => (
            <Select key={f.label} defaultValue={f.def}>
              <SelectTrigger aria-label={f.label} className="h-11! w-full gap-1 rounded-xl bg-card px-2.5 text-[0.8125rem]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {f.opts.map(([v, t]) => <SelectItem key={v} value={v}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          ))}
        </div>

        <Card className="gap-0 overflow-hidden p-0">
          <Scene variant="sea" photo={main.photo} width={400} height={176} credit className="h-44">
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1 text-xs font-bold backdrop-blur">
              <Star className="size-3.5 fill-pro text-pro" aria-hidden="true" /> {main.rating} ({main.reviews})
            </span>
          </Scene>
          <div className="space-y-1 p-4">
            <h2 className="text-lg font-bold">{main.host} · {main.title}</h2>
            <p className="text-sm text-muted-foreground">
              {main.place} · {main.hours} hours · up to {main.max} anglers · {main.extra}
            </p>
            <p className="text-sm">Targets: {main.targets.join(", ")}</p>
            <div className="flex items-center justify-between pt-3">
              <div>
                <span className="tabular text-xl font-extrabold">{peso(main.price)}</span>
                <span className="text-sm text-muted-foreground"> / boat</span>
              </div>
              <Button size="lg" asChild>
                <Link to="/spot/calatagan-point/book?offer=calatagan-point--bangka">Book</Link>
              </Button>
            </div>
          </div>
        </Card>

        <Link to="/spot/mangrove-creek/book" className="block rounded-2xl focus-visible:outline-3 focus-visible:outline-ring">
          <Card className="flex-row gap-4 p-3.5 transition-shadow hover:shadow-md">
            <Scene variant="mangrove" photo={second.photo} width={96} height={96} className="size-24 shrink-0 rounded-xl" />
            <div className="min-w-0 space-y-0.5">
              <h2 className="font-bold">{second.host} · {second.title}</h2>
              <p className="text-sm text-muted-foreground">
                {second.place} · {second.hours} hours · {second.targets.join(", ")}
              </p>
              <p className="flex items-center gap-1 text-sm">
                <Star className="size-3.5 fill-pro text-pro" aria-hidden="true" /> {second.rating} ({second.reviews})
              </p>
              <p className="tabular pt-1 font-extrabold">{peso(second.price)}</p>
            </div>
          </Card>
        </Link>

        <Notice>Trips auto-pause when PAGASA issues a gale or typhoon warning. Full refund.</Notice>

        {mine.length > 0 && (
          <section aria-labelledby="mine" className="space-y-2 pt-2">
            <h2 id="mine" className="font-bold">Your bookings</h2>
            {mine.map((b) => {
              const f = findOffer(b.offerId)
              if (!f) return null
              return (
                <Link key={b.ref} to={`/my-trip/${b.ref}`} className="block rounded-2xl focus-visible:outline-3 focus-visible:outline-ring">
                  <Card className="flex-row items-center justify-between gap-3 p-3.5 transition-shadow hover:shadow-md">
                    <div className="min-w-0">
                      <div className="font-semibold">{f.offer.title} · {f.spot.name}</div>
                      <div className="text-sm text-muted-foreground">{fmtDate(b.date)} · {fmtTime(b.start)} · #{b.ref}</div>
                    </div>
                    <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">Pending</span>
                  </Card>
                </Link>
              )
            })}
          </section>
        )}
      </div>
    </div>
  )
}

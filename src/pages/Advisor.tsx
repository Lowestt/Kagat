import { useMemo } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Camera, Check, Navigation, ShoppingBag } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/app/PageHeader"
import { ProBadge } from "@/components/app/ProBadge"
import { Scene } from "@/components/app/Scene"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { peso } from "@/data/mock"
import { luresFor } from "@/data/lures"
import { spotsFrom } from "@/data/spots"
import { fmtTime, useConditions } from "@/lib/conditions"
import { useLocation } from "@/lib/location"

export default function Advisor() {
  const { coords } = useLocation()
  const [params, setParams] = useSearchParams()
  // Closest spots first, so the default is the one you're most likely fishing.
  const nearby = useMemo(() => [...spotsFrom(coords)].sort((a, b) => a.km - b.km), [coords])
  const spot = nearby.find((s) => s.id === params.get("spot")) ?? nearby[0]
  const { data: c, status } = useConditions(spot)
  const picks = luresFor(spot, c)
  const best = picks[0]
  const also = picks.slice(1)
  const why = [
    `Made for ${best.fish.join(" and ")}, ${spot.habitat.split(",")[0].toLowerCase()}`,
    c
      ? `Go ${c.best.day.toLowerCase()} ${fmtTime(c.best.start)}–${fmtTime(c.best.end)}: ${c.best.reason.toLowerCase()}`
      : status === "loading"
        ? "Checking today's tide and wind…"
        : `Best window ${spot.window}`,
    c
      ? c.windKmh >= 20
        ? `Wind ${c.windKmh} km/h ${c.windDir}: a heavier lure holds its line`
        : `Light wind ${c.windKmh} km/h: the lure swims naturally`
      : null,
  ].filter(Boolean) as string[]
  return (
    <div className="pb-8">
      <PageHeader
        title="Lure Advisor"
        action={
          <Link to="/pro" aria-label="Upgrade to Pro">
            <ProBadge label="PRO · Upgrade" className="h-8 px-3 text-xs" />
          </Link>
        }
      />
      <div className="space-y-4 px-5">
        <div className="space-y-1.5">
          <label htmlFor="advisor-spot" className="text-sm font-medium text-muted-foreground">Fishing at</label>
          <Select value={spot.id} onValueChange={(v) => setParams({ spot: v }, { replace: true })}>
            <SelectTrigger id="advisor-spot" className="h-12! w-full rounded-2xl bg-card text-base">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {nearby.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name} · {s.km} km
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <button
          type="button"
          onClick={() => toast("Camera opens here. We'll read water colour and structure.")}
          className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/30 bg-secondary/50 font-semibold text-secondary-foreground transition-colors hover:bg-secondary"
        >
          <Camera className="size-5" aria-hidden="true" /> Or snap the water you're fishing
        </button>

        <Card className="gap-4 border-2 border-primary p-5 shadow-lg shadow-primary/10">
          <div className="text-xs font-extrabold tracking-widest text-primary uppercase">Best pick · {best.fit}% fit</div>
          <div className="flex items-center gap-4">
            <Scene variant="lure" photo={best.photo} label={best.name} width={80} height={80} className="size-20 shrink-0 rounded-2xl" />
            <div>
              <h2 className="text-lg leading-snug font-extrabold">{best.name}</h2>
              <p className="text-sm text-muted-foreground">{best.how}</p>
            </div>
          </div>
          <ul className="space-y-2">
            {why.map((w) => (
              <li key={w} className="flex gap-2 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                {w}
              </li>
            ))}
          </ul>
          <Button variant="outline" className="w-full" asChild>
            <Link to={`/spot/${spot.id}?go=directions`}>
              <Navigation /> Directions to {spot.name}
            </Link>
          </Button>
          <div className="flex items-center justify-between border-t pt-4">
            <span className="tabular text-xl font-extrabold">{peso(best.price)}</span>
            <Button size="lg" onClick={() => toast.success("Added to cart")}>
              <ShoppingBag /> Buy lure
            </Button>
          </div>
        </Card>

        <h2 className="pt-2 font-bold">Also works</h2>
        <ul className="space-y-3">
          {also.length === 0 && <li className="text-sm text-muted-foreground">No other strong picks for this spot.</li>}
          {also.map((a) => (
            <li key={a.name}>
              <Card className="flex-row items-center gap-4 p-3.5">
                <Scene variant="lure" photo={a.photo} label={a.name} width={56} height={56} className="size-14 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold">{a.name}</span>
                    <span className="tabular shrink-0 text-sm font-bold">{a.fit}%</span>
                  </div>
                  <div className="text-sm text-muted-foreground">{a.how}</div>
                  <div className="text-xs font-medium text-primary">For {a.why}</div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

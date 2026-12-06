import { useMemo, useState } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import { Minus, Plus, Star, Sunrise } from "lucide-react"
import { Notice } from "@/components/app/Notice"
import { PageHeader } from "@/components/app/PageHeader"
import { Scene } from "@/components/app/Scene"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { peso, spots } from "@/data/mock"
import { toast } from "sonner"
import { ADDONS, confirmBooking, isFree, loadDraft, nextDays, offersFor, priceOf, saveDraft } from "@/lib/booking"
import { fmtTime, useConditions } from "@/lib/conditions"
import { cn } from "@/lib/utils"

const chip =
  "h-auto shrink-0 rounded-2xl border bg-card data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"

function manilaNowHours() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date())
  const [h, m] = parts.split(":").map(Number)
  return h + m / 60
}

export default function BookTrip() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const spot = spots.find((s) => s.id === id) ?? spots[0]
  const offers = useMemo(() => offersFor(spot), [spot])
  const days = useMemo(() => nextDays(7), [])
  const { data: c } = useConditions(spot)

  // Resume a draft for this spot if the user came back from the pay screen.
  const prior = loadDraft()
  const resume = prior && offers.some((o) => o.id === prior.offerId) ? prior : null

  const [offerId, setOfferId] = useState(resume?.offerId ?? params.get("offer") ?? offers[0]?.id)
  const offer = offers.find((o) => o.id === offerId) ?? offers[0]
  const bestDayIso = c ? days[c.best.day === "Today" ? 0 : 1].iso : days[1].iso
  const [date, setDate] = useState(resume?.date ?? bestDayIso)
  const [anglers, setAnglers] = useState(Math.min(resume?.anglers ?? 2, offer.max))
  const [addons, setAddons] = useState<string[]>(resume?.addons ?? [])

  // Start times: the dawn bite window first, then the usual slots.
  // Conditions count tomorrow as 24+ hours; wrap to the clock time.
  const bestStart = c ? Math.floor((c.best.start % 24) * 4) / 4 : 5.5
  const nowH = manilaNowHours()
  const isToday = date === days[0].iso
  const slots = [...new Set([bestStart, 5, 6, 14, 15])]
    .filter((t) => t + offer.hours <= 22)
    .filter((t) => !isToday || t > nowH + 2)
    .sort((a, b) => a - b)
  // null = follow the best-bite time until the user picks one.
  const [picked, setStart] = useState<number | null>(resume?.start ?? null)
  const start = picked ?? bestStart
  const startOk = slots.includes(start) ? start : slots[0]

  const free = isFree(offer)
  const draft = { offerId: offer.id, date, start: startOk ?? bestStart, anglers: Math.min(anglers, offer.max), addons: free ? [] : addons }
  const price = priceOf(draft)
  const rough = c && (c.windKmh >= 30 || (c.waveM ?? 0) >= 1.5)
  const ready = startOk != null && !!price

  return (
    <div className="pb-32">
      <PageHeader title="Book a trip" eyebrow={`${spot.name} · ${spot.province}`} back />
      <div className="space-y-6 px-5">
        {rough && (
          <Notice title="Choppy today">
            Wind {c!.windKmh} km/h{c!.waveM != null ? `, waves ${c!.waveM.toFixed(1)} m` : ""}. The captain may move your trip. Full refund if they cancel.
          </Notice>
        )}

        <fieldset className="space-y-2">
          <legend className="mb-2 font-bold">Choose a trip</legend>
          <RadioGroup value={offer.id} onValueChange={(v) => { setOfferId(v); setAnglers((n) => Math.min(n, offers.find((o) => o.id === v)?.max ?? n)) }} className="gap-3">
            {offers.map((o) => (
              <Label
                key={o.id}
                htmlFor={o.id}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-2xl border bg-card p-3 font-normal transition-colors",
                  offer.id === o.id && "border-2 border-primary bg-secondary/50",
                )}
              >
                <Scene variant="sea" photo={o.photo} width={64} height={64} className="size-16 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="font-bold">{o.host} · {o.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {o.hours} h · up to {o.max} · {o.includes}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="flex items-center gap-1 text-xs">
                      <Star className="size-3.5 fill-pro text-pro" aria-hidden="true" /> {o.rating} ({o.reviews})
                    </span>
                    {isFree(o) ? (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">Free · no payment</span>
                    ) : (
                      <span className="tabular text-sm font-extrabold">
                        {peso(o.price)}<span className="font-medium text-muted-foreground"> / {o.per}</span>
                      </span>
                    )}
                  </div>
                </div>
                <RadioGroupItem id={o.id} value={o.id} className="size-5 shrink-0" />
              </Label>
            ))}
          </RadioGroup>
        </fieldset>

        <div className="space-y-2">
          <h2 id="day" className="font-bold">Day</h2>
          <ToggleGroup
            type="single"
            value={date}
            onValueChange={(v) => v && setDate(v)}
            aria-labelledby="day"
            className="-mx-5 flex w-auto justify-start gap-2 overflow-x-auto px-5 pt-2.5 [scrollbar-width:none]"
          >
            {days.map((d) => (
              <ToggleGroupItem key={d.iso} value={d.iso} aria-label={`${d.label}, ${d.month} ${d.day}`} className={cn(chip, "relative w-16 flex-col gap-0 py-2")}>
                <span className="text-xs font-medium opacity-80">{d.label}</span>
                <span className="text-lg font-extrabold">{d.day}</span>
                <span className="text-[0.6875rem] opacity-80">{d.month}</span>
                {d.iso === bestDayIso && <span className="absolute -top-2.5 rounded-full bg-hot px-1.5 leading-4 ring-2 ring-background text-[0.625rem] font-bold text-white">Best</span>}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="space-y-2">
          <h2 id="start" className="font-bold">Start time</h2>
          {slots.length === 0 ? (
            <p className="text-sm text-muted-foreground">No more start times today. Pick another day.</p>
          ) : (
            <ToggleGroup
              type="single"
              value={String(startOk)}
              onValueChange={(v) => v && setStart(Number(v))}
              aria-labelledby="start"
              className="flex w-full flex-wrap justify-start gap-2"
            >
              {slots.map((t) => (
                <ToggleGroupItem key={t} value={String(t)} className={cn(chip, "h-11 gap-1.5 px-3.5 text-sm font-semibold")}>
                  {t === bestStart && <Sunrise className="size-4" aria-hidden="true" />}
                  {fmtTime(t)}
                  {t === bestStart && <span className="sr-only">, best bite</span>}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
          {startOk != null && (
            <p className="text-xs text-muted-foreground">
              {fmtTime(startOk)}–{fmtTime(startOk + offer.hours)} · meet at {offer.meet}
              {startOk === bestStart && c ? ` · starts with the best bite (${c.best.reason.toLowerCase()})` : ""}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold">Anglers</h2>
            <p className="text-xs text-muted-foreground">Up to {offer.max} on this trip</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" aria-label="One fewer angler" disabled={draft.anglers <= 1} onClick={() => setAnglers(draft.anglers - 1)}>
              <Minus />
            </Button>
            <span className="tabular w-6 text-center text-lg font-extrabold" aria-live="polite">{draft.anglers}</span>
            <Button variant="outline" size="icon" aria-label="One more angler" disabled={draft.anglers >= offer.max} onClick={() => setAnglers(draft.anglers + 1)}>
              <Plus />
            </Button>
          </div>
        </div>

        {!free && <fieldset className="space-y-2">
          <legend className="mb-2 font-bold">Add-ons</legend>
          <Card className="gap-0 py-1">
            {ADDONS.map((a, i) => (
              <Label
                key={a.id}
                htmlFor={`addon-${a.id}`}
                className={cn("flex min-h-12 cursor-pointer items-center gap-3 px-4 py-2 font-normal", i > 0 && "border-t")}
              >
                <Checkbox
                  id={`addon-${a.id}`}
                  checked={addons.includes(a.id)}
                  onCheckedChange={(v) => setAddons((xs) => (v ? [...xs, a.id] : xs.filter((x) => x !== a.id)))}
                  className="size-5"
                />
                <span className="flex-1 text-sm">{a.label}</span>
                <span className="tabular text-sm text-muted-foreground">
                  {peso(a.price)}{a.per === "angler" ? " each" : ""}
                </span>
              </Label>
            ))}
          </Card>
        </fieldset>}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-[440px] items-center gap-3 border-t bg-card/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
        <div className="min-w-0 flex-1">
          <div className="tabular text-xl font-extrabold">{free ? "Free" : price ? peso(price.total) : "—"}</div>
          <div className="text-xs text-muted-foreground">
            {free ? "Shore trip · no payment needed" : `incl. ${peso(price?.fee ?? 0)} service fee`}
          </div>
        </div>
        <Button
          size="lg"
          disabled={!ready}
          onClick={() => {
            if (free) {
              const b = confirmBooking(draft, "No payment")
              toast.success("Spot reserved", { description: `${offer.host} will meet you at ${offer.meet}.` })
              navigate(`/my-trip/${b.ref}`)
              return
            }
            saveDraft(draft)
            navigate("/book/pay")
          }}
        >
          {free ? "Reserve" : "Continue to pay"}
        </Button>
      </div>
    </div>
  )
}

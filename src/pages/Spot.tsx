import { useEffect, useRef, useState } from "react"
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { Anchor, LocateFixed, ArrowLeft, ArrowRight, ArrowUp, Bookmark, BookmarkCheck, Car, ChevronLeft, CircleDot, Flag, RotateCw, Ship, CloudSun, Fish, Moon, Navigation, RefreshCw, Sailboat, Waves, Wind } from "lucide-react"
import { toast } from "sonner"
import { BiteScore } from "@/components/app/BiteScore"
import { Scene } from "@/components/app/Scene"
import { TideChart } from "@/components/app/TideChart"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { spots } from "@/data/mock"
import { luresFor } from "@/data/lures"
import { accessNote, directionLinks, tripEstimate } from "@/lib/directions"
import { RouteMap } from "@/components/app/RouteMap"
import { fmtDuration, useRoute } from "@/lib/route"
import type { RouteStep } from "@/lib/route"
import { useLocation } from "@/lib/location"
import { biteClasses, biteLabel, biteLevel } from "@/lib/bite"
import { cn } from "@/lib/utils"
import { fmtTime, useConditions } from "@/lib/conditions"
import type { Conditions } from "@/lib/conditions"

export default function Spot() {
  const { id } = useParams()
  const navigate = useNavigate()
  const spot = spots.find((s) => s.id === id) ?? spots[0]
  const [saved, setSaved] = useState(false)

  const { data: c, status, retry } = useConditions(spot)
  const conditions = c ? cards(c, spot.water === "Saltwater") : null
  const goWindow = c ? `${fmtTime(c.best.start)}–${fmtTime(c.best.end)}` : spot.window
  const { coords, live, label, status: locStatus, locate } = useLocation()
  const trip = tripEstimate(coords, spot)
  const links = directionLinks(spot)
  const picks = luresFor(spot, c)
  const hasBoat = spot.kind.includes("Boat")
  const route = useRoute(coords, spot, !trip.far)
  const [allSteps, setAllSteps] = useState(false)
  const rt = route.data
  const [params] = useSearchParams()
  const goDirections = params.get("go") === "directions"
  // Asking for directions is a clear signal: fetch the real location if we don't have it yet.
  useEffect(() => {
    if (goDirections && !live && locStatus === "idle") locate()
  }, [goDirections, live, locStatus, locate])
  const scrolled = useRef("")
  // Jump to the route once it has loaded, so the layout no longer shifts under us.
  useEffect(() => {
    if (!goDirections || route.status === "loading" || scrolled.current === spot.id) return
    const t = setTimeout(() => {
      scrolled.current = spot.id
      document.getElementById("directions")?.scrollIntoView({ block: "start" })
    }, 300)
    return () => clearTimeout(t)
  }, [goDirections, spot.id, route.status])

  return (
    <div className="pb-28">
      <Scene variant="dawn" photo={spot.photo} width={440} height={260} priority className="h-64">
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/35 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <Button variant="outline" size="icon" aria-label="Go back" onClick={() => navigate(-1)} className="border-0 bg-card/90 backdrop-blur">
            <ChevronLeft className="size-5" />
          </Button>
          <Button
            variant="outline"
            className="h-11 rounded-full border-0 bg-card/90 backdrop-blur"
            aria-pressed={saved}
            onClick={() => {
              setSaved(!saved)
              toast.success(saved ? "Removed from saved spots" : "Spot saved. We'll alert you when it scores 80+.")
            }}
          >
            {saved ? <BookmarkCheck className="text-primary" /> : <Bookmark />}
            {saved ? "Saved" : "Save spot"}
          </Button>
        </div>
        <span className="absolute right-4 bottom-4 rounded-full bg-black/45 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
          1 / 12 · user photos
        </span>
        <a
          href={spot.photo.page}
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-4 left-4 rounded-full bg-black/45 px-2 py-0.5 text-[0.625rem] font-medium text-white/90 backdrop-blur-sm"
        >
          Photo: @{spot.photo.by} / Unsplash
        </a>
      </Scene>

      <div className="space-y-5 px-5 pt-5">
        <div>
          <h1 className="text-[1.75rem] leading-tight font-extrabold">{spot.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {spot.province} · {spot.water} · {spot.kind.join(" + ")} · {spot.habitat}
          </p>
        </div>

        <Card className={cn("flex-row items-center gap-4 p-4", biteLevel(spot.score) === "hot" ? "border-hot/30 bg-hot-soft" : "bg-card")}>
          <BiteScore score={spot.score} size="lg" shape="circle" />
          <div className="min-w-0">
            <Badge className={cn("mb-1", biteClasses[biteLevel(spot.score)])}>{biteLabel[biteLevel(spot.score)]}</Badge>
            <div className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
              Bite score · {c ? c.best.day : "Tomorrow"}
            </div>
            <div className="text-xl font-extrabold">Go: {goWindow}</div>
            <div className="text-sm text-muted-foreground">
              {c ? c.best.reason : status === "error" ? "Live conditions unavailable" : "Checking conditions…"}
            </div>
          </div>
        </Card>

        <section aria-labelledby="getting-there" id="directions" className="scroll-mt-4">
          <Card className="gap-3 p-4">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                {hasBoat && !spot.kind.includes("Shore") ? <Anchor className="size-5" aria-hidden="true" /> : <Car className="size-5" aria-hidden="true" />}
              </span>
              <div className="min-w-0 flex-1" aria-live="polite">
                <h2 id="getting-there" className="font-bold">Getting there</h2>
                {rt ? (
                  <p className="text-sm">
                    <span className="font-semibold">{fmtDuration(rt.mins)}</span>
                    <span className="text-muted-foreground"> · {rt.km} km by road from {live ? "you" : label}</span>
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {route.status === "loading"
                      ? locStatus === "locating"
                        ? "Finding you…"
                        : "Finding the road route…"
                      : route.status === "skipped"
                        ? `${trip.km} km away · fly or take a ferry, then drive`
                        : `About ${trip.time} · ${trip.km} km away (rough estimate)`}
                  </p>
                )}
              </div>
            </div>

            {!live && locStatus !== "denied" && (
              <Button variant="secondary" size="sm" className="h-10 w-full" onClick={locate} disabled={locStatus === "locating"}>
                <LocateFixed className={cn(locStatus === "locating" && "animate-pulse")} />
                {locStatus === "locating" ? "Finding you…" : `Route from my location, not ${label}`}
              </Button>
            )}
            {!live && locStatus === "denied" && (
              <p className="text-xs text-muted-foreground">Location is blocked, so this route starts from {label}. For a route from you, tap the icon left of the web address → Permissions → Location → Allow.</p>
            )}

            <RouteMap from={coords} to={spot} route={rt} />

            <p className="text-xs text-muted-foreground">
              {rt?.ferry ? "Route includes a ferry crossing. " : trip.far ? "Too far to drive in one go. Use Google Maps below for flights and ferries. " : ""}
              {rt && rt.gapKm >= 0.5 ? `The road ends ${rt.gapKm} km from the spot (dashed line). ` : ""}
              {accessNote(spot)}
            </p>

            {rt && rt.steps.length > 0 && (
              <div>
                <ol className="divide-y rounded-xl border">
                  {(allSteps ? rt.steps : rt.steps.slice(0, 4)).map((st, i) => (
                    <li key={i} className="flex items-center gap-3 px-3 py-2.5 text-sm">
                      <StepIcon kind={st.kind} />
                      <span className="min-w-0 flex-1">{st.text}</span>
                      {st.km >= 0.05 && <span className="tabular shrink-0 text-xs text-muted-foreground">{st.km < 1 ? `${Math.round(st.km * 1000)} m` : `${st.km.toFixed(1)} km`}</span>}
                    </li>
                  ))}
                </ol>
                {rt.steps.length > 4 && (
                  <Button variant="link" className="h-9 px-0" onClick={() => setAllSteps(!allSteps)} aria-expanded={allSteps}>
                    {allSteps ? "Show fewer steps" : `Show all ${rt.steps.length} steps`}
                  </Button>
                )}
              </div>
            )}

            {route.status === "error" && (
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-muted-foreground">Couldn't load the road route.</span>
                <Button size="sm" variant="outline" onClick={route.retry}><RefreshCw /> Retry</Button>
              </div>
            )}

            <div>
              <div className="mb-1.5 text-[0.6875rem] font-bold tracking-wide text-muted-foreground uppercase">Navigate with voice</div>
              <div className="grid grid-cols-3 gap-2">
                {([
                  ["Google Maps", links.google],
                  ["Waze", links.waze],
                  ["Apple Maps", links.apple],
                ] as const).map(([name, href]) => (
                  <Button key={name} variant="outline" size="sm" className="h-10 px-2 text-[0.8125rem]" asChild>
                    <a href={href} target="_blank" rel="noreferrer" aria-label={`Navigate in ${name} (opens the app)`}>
                      {name}
                    </a>
                  </Button>
                ))}
              </div>
            </div>
          </Card>
        </section>

        {status === "error" && (
          <Card className="flex-row items-center justify-between gap-3 p-4 text-sm" role="alert">
            <span>Couldn't load live weather and tide. Check your connection.</span>
            <Button size="sm" variant="outline" onClick={retry}><RefreshCw /> Retry</Button>
          </Card>
        )}

        <div className="grid grid-cols-2 gap-3" aria-busy={status === "loading"}>
          {!conditions &&
            status === "loading" &&
            [0, 1, 2, 3].map((i) => (
              <Card key={i} className="h-[92px] animate-pulse gap-2 p-4">
                <div className="h-3 w-20 rounded bg-muted" />
                <div className="h-4 w-28 rounded bg-muted" />
                <div className="h-3 w-16 rounded bg-muted" />
              </Card>
            ))}
          {conditions?.map(({ icon: Icon, k, v, s }) => (
            <Card key={k} className="gap-1 p-4">
              <div className="flex items-center gap-1.5 text-[0.6875rem] font-bold tracking-wide text-muted-foreground uppercase">
                <Icon className="size-4 text-primary" aria-hidden="true" />
                {k}
              </div>
              <div className="font-bold">{v}</div>
              <div className="text-xs text-muted-foreground">{s}</div>
            </Card>
          ))}
        </div>

        {c?.tide && (
          <Card className="gap-2 py-4">
            <CardHeader className="px-4">
              <CardTitle className="flex items-center justify-between text-base">
                Tide today
                <span className="text-xs font-medium text-muted-foreground">
                  Now {fmtTime(c.updated)} · {tideTrend(c)}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3">
              <TideChart points={c.tide} turns={c.turns} now={c.updated} window={c.best.day === "Today" ? c.best : null} />
            </CardContent>
          </Card>
        )}

        {c && (
          <p className="-mt-2 text-[0.6875rem] leading-relaxed text-muted-foreground">
            Live forecast from{" "}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="font-semibold text-primary underline-offset-2 hover:underline">
              Open-Meteo
            </a>
            , updated {fmtTime(c.updated)} PH time.{c.tide ? " Tide is a model estimate, not for navigation." : ""}
          </p>
        )}

        <section aria-labelledby="caught" className="space-y-2">
          <h2 id="caught" className="font-bold">Fish you can target here</h2>
          <ul className="flex flex-wrap gap-2">
            {spot.fish.map((f) => (
              <li key={f} className="flex h-9 items-center gap-1.5 rounded-full border bg-card px-3 text-sm font-medium">
                <Fish className="size-4 text-primary" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="lures" className="space-y-2">
          <div className="flex items-end justify-between gap-2">
            <h2 id="lures" className="font-bold">Best lures for this spot</h2>
            {c && <span className="text-xs text-muted-foreground">Tuned to today's wind</span>}
          </div>
          <Card className="gap-0 py-1">
            {picks.map((l, i) => (
              <div key={l.id}>
                {i > 0 && <Separator />}
                <div className="flex items-center gap-3 px-4 py-3">
                  <Scene variant="lure" photo={l.photo} label={l.name} width={48} height={48} className="size-12 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex justify-between gap-2">
                      <span className="truncate text-sm font-semibold">{l.name}</span>
                      <span className="tabular shrink-0 text-sm font-bold">{l.fit}% fit</span>
                    </div>
                    <Progress value={l.fit} aria-label={`${l.fit}% fit for this spot`} className="h-1.5" />
                    <div className="text-xs text-muted-foreground">{l.how}</div>
                    <div className="text-xs font-medium text-primary">For {l.why}</div>
                  </div>
                </div>
              </div>
            ))}
          </Card>
          <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
            Picked from the fish and habitat here, plus today's conditions. A guide, not catch records.{" "}
            <Link to={`/advisor?spot=${spot.id}`} className="font-semibold text-primary underline-offset-2 hover:underline">
              Ask Lure Advisor
            </Link>
          </p>
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-[440px] gap-3 border-t bg-card/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
        <Button size="lg" className="min-w-0 flex-1 px-3" asChild>
          <a
            href="#directions"
            onClick={(e) => {
              e.preventDefault()
              if (!live && locStatus === "idle") locate()
              document.getElementById("directions")?.scrollIntoView({ behavior: "smooth", block: "start" })
            }}
          >
            <Navigation /> Directions
          </a>
        </Button>
        <Button size="lg" variant="outline" className="min-w-0 flex-1 px-3" asChild>
          <Link to={`/spot/${spot.id}/book`}><Sailboat /> {hasBoat ? "Book a bangka" : "Book a guide"}</Link>
        </Button>
      </div>
    </div>
  )
}

function nextTurn(c: Conditions, kind?: "high" | "low") {
  return c.turns.find((t) => t.t > c.updated && (!kind || t.kind === kind))
}

function tideTrend(c: Conditions) {
  const next = nextTurn(c)
  if (!next) return "steady"
  return next.kind === "high" ? `rising to ${fmtTime(next.t)}` : `falling to ${fmtTime(next.t)}`
}

function cards(c: Conditions, salt: boolean) {
  const next = nextTurn(c)
  const later = next ? c.turns.find((t) => t.t > next.t) : undefined
  return [
    { icon: CloudSun, k: "Weather", v: `${c.tempC}°C ${c.weather.toLowerCase()}`, s: `Rain ${c.rainChance}% next 6 h` },
    {
      icon: Wind,
      k: salt ? "Wind + waves" : "Wind",
      v: `${c.windKmh} km/h ${c.windDir}`,
      s: salt && c.waveM != null ? `Waves ${c.waveM.toFixed(1)} m` : c.gustKmh != null ? `Gusts ${c.gustKmh} km/h` : "",
    },
    next
      ? {
          icon: Waves,
          k: "Next tide",
          v: `${next.kind === "high" ? "High" : "Low"} ${fmtTime(next.t)}`,
          s: `${next.h.toFixed(1)} m${later ? ` · then ${later.kind} ${fmtTime(later.t)}` : ""}`,
        }
      : { icon: Waves, k: "Tide", v: salt ? "No data" : "No tide", s: salt ? "Model unavailable here" : "Freshwater lake" },
    {
      icon: Moon,
      k: salt ? "Moon + water" : "Moon + sunrise",
      v: c.moon.name,
      s: salt && c.seaTempC != null ? `Sea temp ${c.seaTempC}°C · ${c.moon.illumination}% lit` : `Sunrise ${fmtTime(c.sunrise)} · ${c.moon.illumination}% lit`,
    },
  ]
}

function StepIcon({ kind }: { kind: RouteStep["kind"] }) {
  const Icon = { depart: CircleDot, left: ArrowLeft, right: ArrowRight, straight: ArrowUp, roundabout: RotateCw, ferry: Ship, arrive: Flag }[kind]
  return (
    <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", kind === "arrive" ? "bg-hot/15 text-hot" : "bg-muted text-foreground")}>
      <Icon className="size-4" aria-hidden="true" />
    </span>
  )
}

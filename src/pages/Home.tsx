import { useMemo, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { Bell, Building2, ChevronRight, Globe2, LocateFixed, MapPin, Navigation, Search, Waves } from "lucide-react"
import { BiteScore } from "@/components/app/BiteScore"
import { Logo } from "@/components/app/Logo"
import { SeaMap } from "@/components/app/SeaMap"
import { InstallButton } from "@/components/app/InstallButton"
import { ThemeToggle } from "@/components/app/ThemeToggle"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { kmBetween, nearbySpots, regions, spotsFrom } from "@/data/spots"
import { TOWN_RADIUS_KM, findTowns, towns } from "@/data/towns"
import type { Town } from "@/data/towns"
import type { Region, Spot } from "@/data/spots"
import { useLocation } from "@/lib/location"
import { cn } from "@/lib/utils"

const filters = ["All", "Shore", "Boat", "Saltwater", "Freshwater"] as const
const filterLabel: Record<(typeof filters)[number], string> = {
  All: "All",
  Shore: "Shore",
  Boat: "Boat",
  Saltwater: "Sea",
  Freshwater: "Lake",
}
const locCopy = {
  none: { title: "Find spots near you", body: "We use your location only to sort spots by distance." },
  blocked: {
    title: "Location is blocked for Kagat",
    body: "Tap the icon left of the web address → Permissions → Location → Allow, then tap Try again.",
  },
  off: { title: "Your phone's Location is off", body: "Swipe down from the top of the screen, turn on Location, then tap Try again." },
  slow: { title: "Couldn't get a GPS fix", body: "Move near a window or outside and tap Try again. Showing Batangas for now." },
  unsupported: { title: "Location isn't available", body: "This browser can't share your location. Showing Batangas for now." },
} as const

type Area = "All" | "Near" | "Town" | Region
const areas: { v: Area; label: string }[] = [
  { v: "Near", label: "Near me" },
  { v: "All", label: "All Philippines" },
  ...regions.map((r) => ({ v: r, label: r })),
]
const PREVIEW = 5

/** Quiet chip: plain text until chosen, then a soft tinted pill. */
const chip =
  "h-10 shrink-0 rounded-full border border-transparent bg-transparent px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-[state=on]:border-primary/20 data-[state=on]:bg-primary/10 data-[state=on]:font-semibold data-[state=on]:text-primary dark:data-[state=on]:bg-primary/15"

function matches(s: Spot, filter: string, term: string) {
  return (
    (filter === "All" || s.kind.includes(filter as "Shore" | "Boat") || s.water === filter) &&
    (!term ||
      s.name.toLowerCase().includes(term) ||
      s.province.toLowerCase().includes(term) ||
      s.fish.some((f) => f.toLowerCase().includes(term)))
  )
}

export default function Home() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState<(typeof filters)[number]>("All")
  const { coords, live, status, problem, label, fix, locate } = useLocation()
  // ?town=Lemery opens the map on that town (shareable link).
  const [params, setParams] = useSearchParams()
  const linked = towns.find((t) => t.name.toLowerCase() === params.get("town")?.toLowerCase()) ?? null
  const [area, setArea] = useState<Area>(linked ? "Town" : "Near")
  const [q, setQ] = useState("")
  const [showAll, setShowAll] = useState(false)
  const [town, setTown] = useState<Town | null>(linked)
  const townHits = useMemo(() => (area === "Town" && town && q.trim().toLowerCase() === town.name.toLowerCase() ? [] : findTowns(q)), [q, area, town])

  const all = useMemo(() => spotsFrom(coords), [coords])

  const visible = useMemo(() => {
    // While browsing a town, the search box picks towns instead of filtering.
    const term = area === "Town" ? "" : q.trim().toLowerCase()
    const pool =
      area === "Town" && town
        ? all
            .map((s) => ({ ...s, fromTown: Math.round(kmBetween(town, s) * 10) / 10 }))
            .filter((s) => s.fromTown <= TOWN_RADIUS_KM)
        : area === "Near"
          ? nearbySpots(all)
          : area === "All"
            ? all
            : all.filter((s) => s.region === area)
    return pool
      .filter((s) => matches(s, filter, term))
      .sort((a, b) =>
        area === "Town" ? (a as { fromTown?: number }).fromTown! - (b as { fromTown?: number }).fromTown! : area === "Near" ? a.km - b.km : b.score - a.score,
      ) as (typeof all[number] & { fromTown?: number })[]
  }, [all, filter, area, q, town])

  // The map always shows every spot (still honouring the filter chips and search);
  // the area picker only decides where it frames and what the list below shows.
  const mapSpots = useMemo(() => {
    const term = area === "Town" ? "" : q.trim().toLowerCase()
    return all.filter((s) => matches(s, filter, term))
  }, [all, filter, area, q])

  const list = showAll ? visible : visible.slice(0, PREVIEW)
  const heading = area === "Town" && town ? `Spots around ${town.name}` : area === "Near" ? "Closest to you" : area === "All" ? "Best bite in the Philippines" : `Best bite in ${area}`

  return (
    <div className="space-y-5 px-5 pt-5 pb-8">
      <div className="flex items-center justify-between">
        <Logo />
        <div className="flex items-center gap-2">
          <InstallButton />
          <ThemeToggle />
          <Button variant="outline" size="icon" aria-label="Notifications, 3 new" className="relative" asChild>
            <Link to="/notifications">
              <Bell className="size-5" />
              <span className="absolute top-2 right-2.5 size-2.5 rounded-full border-2 border-card bg-hot" />
            </Link>
          </Button>
        </div>
      </div>

      <div>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-4" aria-hidden="true" /> {live ? "You're in" : "Showing"} · {label}
          {live && coords.accuracy != null && (
            <span className="tabular" title="Location accuracy">
              {" "}· {status === "locating" ? "refining…" : `±${coords.accuracy < 1000 ? `${coords.accuracy} m` : `${(coords.accuracy / 1000).toFixed(1)} km`}`}
            </span>
          )}
          {!live && <span className="sr-only"> (default location)</span>}
        </p>
        <h1 className="text-[1.75rem] leading-tight font-extrabold">Where's the bite?</h1>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <label htmlFor="search" className="sr-only">Search spots, provinces or fish</label>
        <Input
          id="search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search spots, provinces or fish"
          className="h-12 rounded-2xl bg-card pl-12 text-base"
          aria-describedby={townHits.length ? "town-hits" : undefined}
        />
        {townHits.length > 0 && (
          <ul id="town-hits" aria-label="Towns" className="absolute inset-x-0 top-[calc(100%+6px)] z-[1200] overflow-hidden rounded-2xl border bg-popover shadow-lg">
            {townHits.map((t) => {
              const n = all.filter((s) => kmBetween(t, s) <= TOWN_RADIUS_KM).length
              return (
                <li key={t.name + t.province}>
                  <button
                    type="button"
                    className="flex min-h-12 w-full cursor-pointer items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-muted"
                    onClick={() => {
                      setTown(t)
                      setArea("Town")
                      setParams({ town: t.name }, { replace: true })
                      setQ("")
                      setShowAll(true)
                    }}
                  >
                    <Building2 className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="font-semibold">{t.name}</span>
                      <span className="text-muted-foreground">, {t.province}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">{n ? `${n} spot${n > 1 ? "s" : ""} nearby` : "No spots yet"}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className="-mx-5 flex items-center gap-1.5 overflow-x-auto px-5 [scrollbar-width:none]">
        <Select value={area} onValueChange={(v) => {
            setArea(v as Area)
            setShowAll(false)
            if (v !== "Town") setParams({}, { replace: true })
          }}>
          <SelectTrigger
            aria-label="Area"
            className="h-10 shrink-0 gap-1.5 rounded-full border-border bg-card px-3 text-sm font-semibold shadow-xs data-[size=default]:h-10"
          >
            {area === "Town" ? (
              <Building2 className="size-4 text-primary" aria-hidden="true" />
            ) : area === "Near" ? (
              <Navigation className="size-4 text-primary" aria-hidden="true" />
            ) : (
              <Globe2 className="size-4 text-primary" aria-hidden="true" />
            )}
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" className="z-[1100] rounded-xl">
            {town && (
              <SelectItem value="Town" className="h-10 rounded-lg">
                {town.name}
              </SelectItem>
            )}
            {areas.map((a) => (
              <SelectItem key={a.v} value={a.v} className="h-10 rounded-lg">
                {a.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <span className="mx-0.5 h-5 w-px shrink-0 bg-border" aria-hidden="true" />

        <ToggleGroup
          type="single"
          value={filter === "All" ? "" : filter}
          onValueChange={(v) => setFilter((v || "All") as typeof filter)}
          aria-label="Filter spots"
          className="flex min-w-0 flex-1 justify-between gap-0"
        >
          {filters.filter((f) => f !== "All").map((f) => (
            <ToggleGroupItem key={f} value={f} className={chip} aria-label={f === "Saltwater" || f === "Freshwater" ? f : undefined}>
              {filterLabel[f]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {!live && (
        <Card className="flex-row items-center gap-3 border-primary/25 bg-secondary/60 p-4" aria-live="polite">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <LocateFixed className={cn("size-5", status === "locating" && "animate-pulse")} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 text-sm">
            <div className="font-bold">{locCopy[problem ?? "none"].title}</div>
            <div className="text-muted-foreground">{locCopy[problem ?? "none"].body}</div>
          </div>
          {problem !== "unsupported" && (
            <Button size="sm" onClick={locate} disabled={status === "locating"}>
              {status === "locating" ? "Finding…" : problem ? "Try again" : "Use my location"}
            </Button>
          )}
        </Card>
      )}

      <div className="-mx-5">
        <SeaMap
          spots={mapSpots}
          frame={visible}
          me={coords}
          fix={fix}
          near={area === "Near" || area === "Town"}
          focus={area === "Town" ? town : null}
          locating={status === "locating"}
          onLocate={locate}
          onHotZones={() => navigate("/pro")}
        />
      </div>

      <section aria-labelledby="best" className="space-y-3">
        <div className="flex items-end justify-between gap-2">
          <h2 id="best" className="text-lg font-bold">{heading}</h2>
          {visible.length > PREVIEW && (
            <Button variant="link" className="h-auto shrink-0 px-0" onClick={() => setShowAll(!showAll)} aria-expanded={showAll}>
              {showAll ? "Show less" : `See all ${visible.length}`}
            </Button>
          )}
        </div>
        {visible.length === 0 && (
          <Card className="items-center p-6 text-center text-sm text-muted-foreground">
            <Waves className="size-6" aria-hidden="true" />
            No spots match. Try another area, filter or fish name.
          </Card>
        )}
        <ul className="space-y-3">
          {list.map((s) => (
            <li key={s.id}>
              <Link
                to={`/spot/${s.id}`}
                className="flex items-center gap-4 rounded-2xl border bg-card p-3.5 transition-shadow hover:shadow-md focus-visible:outline-3 focus-visible:outline-ring"
              >
                <BiteScore score={s.score} />
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{s.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {s.fromTown != null && town ? `${s.fromTown} km from ${town.name}` : `${s.province} · ${s.km} km`} · Best {s.window}
                  </div>
                  <div className="text-sm text-foreground/80">{s.fish.join(" · ")}</div>
                </div>
                <ChevronRight className="size-5 text-muted-foreground" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

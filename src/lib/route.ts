import { useCallback, useEffect, useState } from "react"

type Point = { lat: number; lng: number }

export type RouteStep = { text: string; km: number; kind: "depart" | "left" | "right" | "straight" | "roundabout" | "ferry" | "arrive" }
export type Route = {
  km: number
  mins: number
  /** [lat, lng] pairs for the road line. */
  line: [number, number][]
  steps: RouteStep[]
  /** Distance from where the road ends to the spot itself (shore walk or boat ride). */
  gapKm: number
  ferry: boolean
}

type OsrmStep = {
  distance: number
  name: string
  mode: string
  maneuver: { type: string; modifier?: string; exit?: number }
}

const cache = new Map<string, Route>()
// Round to ~100 m so we never send a precise home location to the routing server.
const r3 = (n: number) => Math.round(n * 1000) / 1000

function stepText(s: OsrmStep): RouteStep {
  const { type, modifier = "", exit } = s.maneuver
  const road = s.name || "the road"
  const km = s.distance / 1000
  if (s.mode === "ferry") return { text: `Take the ferry${s.name ? ` (${s.name})` : ""}`, km, kind: "ferry" }
  if (type === "depart") return { text: `Head out${s.name ? ` on ${road}` : ""}`, km, kind: "depart" }
  if (type === "arrive") return { text: "Arrive at the road end nearest the spot", km, kind: "arrive" }
  if (type === "roundabout" || type === "rotary")
    return { text: `At the roundabout, take exit ${exit ?? 1}${s.name ? ` onto ${road}` : ""}`, km, kind: "roundabout" }
  const kind: RouteStep["kind"] = modifier.includes("left") ? "left" : modifier.includes("right") ? "right" : "straight"
  const verb =
    type === "turn" || type === "end of road"
      ? `Turn ${modifier}`
      : type === "fork"
        ? `Keep ${modifier.replace("slight ", "")} at the fork`
        : type === "merge" || type === "on ramp"
          ? "Merge"
          : kind === "straight"
            ? "Continue"
            : `Bear ${modifier.replace("slight ", "")}`
  return { text: `${verb}${s.name ? ` onto ${road}` : ""}`, km, kind }
}

export async function fetchRoute(from: Point, to: Point, signal?: AbortSignal): Promise<Route> {
  const key = `${r3(from.lat)},${r3(from.lng)}>${to.lat},${to.lng}`
  const hit = cache.get(key)
  if (hit) return hit
  const url =
    `https://router.project-osrm.org/route/v1/driving/${r3(from.lng)},${r3(from.lat)};${to.lng},${to.lat}` +
    `?overview=full&geometries=geojson&steps=true`
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(`route ${res.status}`)
  const d = await res.json()
  if (d.code !== "Ok" || !d.routes?.length) throw new Error(d.code || "no route")
  const r = d.routes[0]
  const raw: OsrmStep[] = r.legs[0].steps
  // Drop zero-length noise and merge "continue" steps that only rename the road.
  const steps: RouteStep[] = []
  for (const s of raw) {
    const st = stepText(s)
    const prev = steps[steps.length - 1]
    if (prev && st.kind === "straight" && prev.kind !== "arrive" && st.km < 0.3) {
      prev.km += st.km
      continue
    }
    steps.push(st)
  }
  const route: Route = {
    km: Math.round(r.distance / 100) / 10,
    mins: Math.round(r.duration / 60),
    line: r.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]),
    steps,
    gapKm: Math.round((d.waypoints?.[1]?.distance ?? 0) / 100) / 10,
    ferry: raw.some((s) => s.mode === "ferry"),
  }
  cache.set(key, route)
  return route
}

export function fmtDuration(mins: number) {
  if (mins < 60) return `${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

export function useRoute(from: Point, to: Point, enabled = true) {
  const [state, setState] = useState<{ data: Route | null; status: "loading" | "ready" | "error" | "skipped" }>({
    data: null,
    status: enabled ? "loading" : "skipped",
  })
  const [n, setN] = useState(0)
  const key = `${r3(from.lat)},${r3(from.lng)}>${to.lat},${to.lng}`
  useEffect(() => {
    if (!enabled) {
      setState({ data: null, status: "skipped" })
      return
    }
    const ac = new AbortController()
    // The public router can stall on very long trips; give up after 12 s.
    const timer = setTimeout(() => ac.abort(), 12000)
    let done = false
    setState({ data: null, status: "loading" })
    fetchRoute(from, to, ac.signal)
      .then((data) => setState({ data, status: "ready" }))
      .catch(() => {
        if (!done) setState({ data: null, status: "error" })
      })
      .finally(() => clearTimeout(timer))
    return () => {
      done = true
      clearTimeout(timer)
      ac.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, n, enabled])
  const retry = useCallback(() => setN((x) => x + 1), [])
  return { ...state, retry }
}

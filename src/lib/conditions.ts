// Live conditions for a fishing spot from Open-Meteo (https://open-meteo.com, CC BY 4.0, no API key).
// - Forecast API: temperature, weather, rain chance, wind, sunrise.
// - Marine API: waves, sea temperature and hourly sea level (tide + surge), saltwater spots only.
// Times are kept as Philippine wall-clock hours (Asia/Manila), independent of the device time zone.
import { useCallback, useEffect, useState } from "react"
import type { Spot } from "@/data/spots"

const TZ = "Asia/Manila"

export type TidePoint = { t: number; h: number } // t = hours since today 00:00 (can exceed 24)
export type TideTurn = { t: number; h: number; kind: "high" | "low" }

export type Conditions = {
  updated: number // hours since today 00:00
  tempC: number
  weather: string
  weatherCode: number
  rainChance: number // max % over the next 6 hours
  windKmh: number
  windDir: string
  gustKmh: number | null
  sunrise: number // hours, of the day the best window is on
  waveM: number | null
  seaTempC: number | null
  tide: TidePoint[] | null // 48 hourly points from today 00:00
  turns: TideTurn[] // highs and lows over the 48 h
  moon: { name: string; illumination: number }
  best: { day: "Today" | "Tomorrow"; start: number; end: number; reason: string }
}

/* ── helpers ── */

const hoursOf = (iso: string, base: string) => {
  // iso like 2026-12-04T05:40 ; base like 2026-12-04
  const [d, hm] = iso.split("T")
  const [h, m] = hm.split(":").map(Number)
  const dayOffset = d === base ? 0 : Math.round((Date.parse(d) - Date.parse(base)) / 86400000)
  return dayOffset * 24 + h + m / 60
}

export function fmtTime(hours: number) {
  const h24 = Math.floor(((hours % 24) + 24) % 24)
  const m = Math.round((hours - Math.floor(hours)) * 60) % 60
  const ampm = h24 < 12 ? "AM" : "PM"
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`
}

const compass = (deg: number) => ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(deg / 45) % 8]

const WMO: Record<number, string> = {
  0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Overcast", 45: "Fog", 48: "Fog",
  51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain",
  80: "Rain showers", 81: "Rain showers", 82: "Heavy showers", 95: "Thunderstorm", 96: "Thunderstorm", 99: "Thunderstorm",
}

function moonPhase(date = new Date()) {
  const synodic = 29.530588853
  const knownNew = Date.UTC(2000, 0, 6, 18, 14)
  const age = ((((date.getTime() - knownNew) / 86400000) % synodic) + synodic) % synodic
  const illumination = Math.round(((1 - Math.cos((2 * Math.PI * age) / synodic)) / 2) * 100)
  const names = ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"]
  return { name: names[Math.round((age / synodic) * 8) % 8], illumination }
}

/** Local highs and lows, refined to sub-hour with a parabola through 3 points. */
function findTurns(pts: TidePoint[]): TideTurn[] {
  const out: TideTurn[] = []
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1].h, pts[i].h, pts[i + 1].h]
    const high = b >= a && b > c
    const low = b <= a && b < c
    if (!high && !low) continue
    const denom = a - 2 * b + c
    const dx = denom === 0 ? 0 : (0.5 * (a - c)) / denom
    const h = b - 0.25 * (a - c) * dx
    out.push({ t: pts[i].t + dx, h: Math.round(h * 100) / 100, kind: high ? "high" : "low" })
  }
  return out
}

function tideAt(pts: TidePoint[], t: number) {
  const i = Math.max(0, Math.min(pts.length - 2, Math.floor(t)))
  const f = t - pts[i].t
  return pts[i].h + (pts[i + 1].h - pts[i].h) * f
}

/* ── fetch + cache ── */

const cache = new Map<string, { at: number; data: Conditions }>()
const TTL = 20 * 60 * 1000

export async function fetchConditions(spot: Spot, signal?: AbortSignal): Promise<Conditions> {
  const hit = cache.get(spot.id)
  if (hit && Date.now() - hit.at < TTL) return hit.data

  const coords = `latitude=${spot.lat}&longitude=${spot.lng}`
  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?${coords}&timezone=${encodeURIComponent(TZ)}&forecast_days=2` +
    `&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
    `&hourly=precipitation_probability&daily=sunrise`
  const marineUrl =
    `https://marine-api.open-meteo.com/v1/marine?${coords}&timezone=${encodeURIComponent(TZ)}&forecast_days=2` +
    `&cell_selection=sea&current=wave_height,sea_surface_temperature&hourly=sea_level_height_msl`

  const salt = spot.water === "Saltwater"
  const [w, m] = await Promise.all([
    fetch(weatherUrl, { signal }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Weather ${r.status}`)))),
    salt ? fetch(marineUrl, { signal }).then((r) => (r.ok ? r.json() : null)).catch(() => null) : Promise.resolve(null),
  ])

  const base: string = w.current.time.split("T")[0]
  const now = hoursOf(w.current.time, base)

  const rainNext6 = (w.hourly.precipitation_probability as (number | null)[])
    .slice(Math.floor(now), Math.floor(now) + 6)
    .reduce<number>((mx, v) => Math.max(mx, v ?? 0), 0)

  let tide: TidePoint[] | null = null
  if (m?.hourly?.sea_level_height_msl) {
    const vals = m.hourly.sea_level_height_msl as (number | null)[]
    const times = m.hourly.time as string[]
    const pts = times.map((t, i) => ({ t: hoursOf(t, base), h: vals[i] })).filter((p): p is TidePoint => p.h !== null)
    if (pts.length > 24) tide = pts
  }
  const turns = tide ? findTurns(tide) : []

  // Best window: from 20 min before sunrise to 90 min after, today if still ahead, else tomorrow.
  const sunrises = (w.daily.sunrise as string[]).map((s) => hoursOf(s, base))
  const useToday = now < sunrises[0] + 1
  const sunrise = useToday ? sunrises[0] : sunrises[1] ?? sunrises[0] + 24
  const start = sunrise - 1 / 3
  const end = sunrise + 1.5
  let tideBit = "Dawn light"
  if (tide) {
    const rising = tideAt(tide, end) > tideAt(tide, start)
    tideBit = rising ? "Rising tide at dawn" : "Falling tide at dawn"
  }
  const windKmh = Math.round(w.current.wind_speed_10m)
  const windBit = windKmh <= 15 ? "light wind" : windKmh <= 25 ? "moderate wind" : "strong wind, take care"

  const data: Conditions = {
    updated: now,
    tempC: Math.round(w.current.temperature_2m),
    weatherCode: w.current.weather_code,
    weather: WMO[w.current.weather_code] ?? "Mixed",
    rainChance: rainNext6,
    windKmh,
    windDir: compass(w.current.wind_direction_10m),
    gustKmh: w.current.wind_gusts_10m != null ? Math.round(w.current.wind_gusts_10m) : null,
    sunrise,
    waveM: m?.current?.wave_height ?? null,
    seaTempC: m?.current?.sea_surface_temperature != null ? Math.round(m.current.sea_surface_temperature) : null,
    tide,
    turns,
    moon: moonPhase(),
    best: { day: useToday ? "Today" : "Tomorrow", start, end, reason: `${tideBit} + ${windBit}` },
  }
  cache.set(spot.id, { at: Date.now(), data })
  return data
}

export function useConditions(spot: Spot) {
  const [state, setState] = useState<{ data: Conditions | null; status: "loading" | "ready" | "error" }>({
    data: cache.get(spot.id)?.data ?? null,
    status: cache.has(spot.id) ? "ready" : "loading",
  })
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    const ctrl = new AbortController()
    setState((s) => ({ data: s.data, status: s.data ? "ready" : "loading" }))
    fetchConditions(spot, ctrl.signal)
      .then((data) => setState({ data, status: "ready" }))
      .catch((e) => {
        if (e?.name !== "AbortError") setState({ data: null, status: "error" })
      })
    return () => ctrl.abort()
  }, [spot, nonce])

  const retry = useCallback(() => {
    cache.delete(spot.id)
    setNonce((n) => n + 1)
  }, [spot.id])

  return { ...state, retry }
}

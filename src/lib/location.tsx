import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import type { ReactNode } from "react"
import { HOME, kmBetween, spots } from "@/data/spots"
import { towns } from "@/data/towns"

export type LocStatus = "idle" | "locating" | "granted" | "denied" | "unavailable"
/** Why the last attempt failed: the site is blocked, the phone's Location is off, or no fix in time. */
export type LocProblem = "blocked" | "off" | "slow" | "unsupported" | null
type Coords = { lat: number; lng: number; accuracy?: number }
type Ctx = {
  coords: Coords
  /** True when coords come from the device, false when using the Batangas fallback. */
  live: boolean
  status: LocStatus
  problem: LocProblem
  /** Human label for where the user is: the nearest town, or the province of the closest spot. */
  label: string
  /** Increases on every new device fix, so the map can follow the user. */
  fix: number
  locate: () => void
}

const LocationContext = createContext<Ctx | null>(null)
const KEY = "kagat-loc"

/** Stop refining once the fix is this good (metres), or after REFINE_MS. */
const GOOD_ENOUGH_M = 20
/** Keep refining for this long after the first fix. */
const REFINE_MS = 15000
/** Give up if nothing at all arrives in this time (GPS indoors can be slow). */
const GIVE_UP_MS = 30000

function labelFor(c: Coords) {
  let town = towns[0]
  let townKm = Infinity
  for (const t of towns) {
    const km = kmBetween(c, t)
    if (km < townKm) [town, townKm] = [t, km]
  }
  if (townKm < 12) return `${townKm < 3 ? "" : "Near "}${town.name}, ${town.province}`
  let best = spots[0]
  let bestKm = Infinity
  for (const s of spots) {
    const km = kmBetween(c, s)
    if (km < bestKm) [best, bestKm] = [s, km]
  }
  return bestKm < 120 ? best.province : "Philippines"
}

export function LocationProvider({ children }: { children: ReactNode }) {
  const [coords, setCoords] = useState<Coords | null>(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem(KEY) ?? "null")
      return v && typeof v.lat === "number" ? v : null
    } catch {
      return null
    }
  })
  const [status, setStatus] = useState<LocStatus>(coords ? "granted" : "idle")

  const [fix, setFix] = useState(0)
  const watch = useRef<{ id: number; timer: number } | null>(null)

  const stopWatching = useCallback(() => {
    if (!watch.current) return
    navigator.geolocation.clearWatch(watch.current.id)
    clearTimeout(watch.current.timer)
    watch.current = null
  }, [])

  const [problem, setProblem] = useState<LocProblem>(null)

  // Get a quick fix first (network/Wi-Fi, usually under a second), then keep refining with GPS:
  // indoors a GPS-only request can take 30 s or more, or never arrive.
  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus("unavailable")
      setProblem("unsupported")
      return
    }
    stopWatching()
    setStatus("locating")
    setProblem(null)
    let best = Infinity
    let lastError: GeolocationPositionError | null = null
    const finish = () => {
      stopWatching()
      if (best < Infinity) {
        setStatus((st) => (st === "locating" ? "granted" : st))
        return
      }
      const denied = lastError?.code === 1
      setStatus(denied ? "denied" : "unavailable")
      setProblem(denied ? "blocked" : lastError?.code === 2 ? "off" : "slow")
    }
    const onFix = (pos: GeolocationPosition) => {
      const { latitude, longitude, accuracy } = pos.coords
      if (accuracy >= best) return
      const first = best === Infinity
      best = accuracy
      const c = { lat: latitude, lng: longitude, accuracy: Math.round(accuracy) }
      sessionStorage.setItem(KEY, JSON.stringify(c))
      setCoords(c)
      setFix((n) => n + 1)
      if (accuracy <= GOOD_ENOUGH_M) return finish()
      // Once we have something, refine for a limited time.
      if (first && watch.current) {
        clearTimeout(watch.current.timer)
        watch.current.timer = window.setTimeout(finish, REFINE_MS)
      }
    }
    let unavailable = 0
    const onError = (err: GeolocationPositionError) => {
      lastError = err
      // Permission problems won't fix themselves. When both the quick and the GPS request say
      // "unavailable", the phone's Location is switched off. Otherwise keep waiting for GPS.
      if (err.code === err.PERMISSION_DENIED) finish()
      else if (err.code === err.POSITION_UNAVAILABLE && ++unavailable >= 2 && best === Infinity) finish()
    }
    // No `timeout` on the watch: a TIMEOUT error would end it. Our own timers decide.
    const id = navigator.geolocation.watchPosition(onFix, onError, { enableHighAccuracy: true, maximumAge: 0 })
    watch.current = { id, timer: window.setTimeout(finish, GIVE_UP_MS) }
    navigator.geolocation.getCurrentPosition(onFix, onError, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 })
  }, [stopWatching])

  useEffect(() => stopWatching, [stopWatching])

  // If the user already allowed location for this site, refresh it quietly on start.
  useEffect(() => {
    navigator.permissions
      ?.query({ name: "geolocation" as PermissionName })
      .then((p) => {
        if (p.state === "granted") locate()
        if (p.state === "denied") {
          setStatus("denied")
          setProblem("blocked")
        }
        // If they unblock it in site settings and come back, find them right away.
        p.onchange = () => {
          if (p.state === "granted") locate()
          if (p.state === "denied") {
            setStatus("denied")
            setProblem("blocked")
          }
        }
      })
      .catch(() => {})
  }, [locate])

  const value = useMemo<Ctx>(() => {
    const c = coords ?? { lat: HOME.lat, lng: HOME.lng }
    return { coords: c, live: !!coords, status, problem, label: coords ? labelFor(c) : HOME.label, fix, locate }
  }, [coords, status, problem, fix, locate])

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
}

export function useLocation() {
  const ctx = useContext(LocationContext)
  if (!ctx) throw new Error("useLocation must be used inside LocationProvider")
  return ctx
}

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import type { ReactNode } from "react"
import { HOME, kmBetween, spots } from "@/data/spots"
import { towns } from "@/data/towns"

export type LocStatus = "idle" | "locating" | "granted" | "denied" | "unavailable"
type Coords = { lat: number; lng: number; accuracy?: number }
type Ctx = {
  coords: Coords
  /** True when coords come from the device, false when using the Batangas fallback. */
  live: boolean
  status: LocStatus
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
const REFINE_MS = 15000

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

  // Ask for a fresh GPS fix and keep refining it for a few seconds: the first reading is
  // often a rough Wi-Fi/cell estimate, and GPS tightens it to a few metres.
  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus("unavailable")
      return
    }
    stopWatching()
    setStatus("locating")
    let best = Infinity
    // Status stays "locating" while refining, so the UI can show it and the map keeps following.
    const finish = () => {
      stopWatching()
      setStatus((st) => (st === "locating" ? (best === Infinity ? "unavailable" : "granted") : st))
    }
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords
        if (accuracy > best) return
        best = accuracy
        const c = { lat: latitude, lng: longitude, accuracy: Math.round(accuracy) }
        sessionStorage.setItem(KEY, JSON.stringify(c))
        setCoords(c)
        setFix((n) => n + 1)
        if (accuracy <= GOOD_ENOUGH_M) finish()
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) setStatus("denied")
        finish()
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    )
    watch.current = { id, timer: window.setTimeout(finish, REFINE_MS) }
  }, [stopWatching])

  useEffect(() => stopWatching, [stopWatching])

  // If the user already allowed location for this site, refresh it quietly on start.
  useEffect(() => {
    navigator.permissions
      ?.query({ name: "geolocation" as PermissionName })
      .then((p) => {
        if (p.state === "granted") locate()
        if (p.state === "denied") setStatus("denied")
      })
      .catch(() => {})
  }, [locate])

  const value = useMemo<Ctx>(() => {
    const c = coords ?? { lat: HOME.lat, lng: HOME.lng }
    return { coords: c, live: !!coords, status, label: coords ? labelFor(c) : HOME.label, fix, locate }
  }, [coords, status, fix, locate])

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
}

export function useLocation() {
  const ctx = useContext(LocationContext)
  if (!ctx) throw new Error("useLocation must be used inside LocationProvider")
  return ctx
}

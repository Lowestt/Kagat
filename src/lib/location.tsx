import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { ReactNode } from "react"
import { HOME, kmBetween, spots } from "@/data/spots"

export type LocStatus = "idle" | "locating" | "granted" | "denied" | "unavailable"
type Coords = { lat: number; lng: number; accuracy?: number }
type Ctx = {
  coords: Coords
  /** True when coords come from the device, false when using the Batangas fallback. */
  live: boolean
  status: LocStatus
  /** Human label for where the user is: the province of the closest spot. */
  label: string
  locate: () => void
}

const LocationContext = createContext<Ctx | null>(null)
const KEY = "kagat-loc"

function labelFor(c: Coords) {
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

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus("unavailable")
      return
    }
    setStatus("locating")
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy }
        sessionStorage.setItem(KEY, JSON.stringify(c))
        setCoords(c)
        setStatus("granted")
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    )
  }, [])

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
    return { coords: c, live: !!coords, status, label: coords ? labelFor(c) : HOME.label, locate }
  }, [coords, status, locate])

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
}

export function useLocation() {
  const ctx = useContext(LocationContext)
  if (!ctx) throw new Error("useLocation must be used inside LocationProvider")
  return ctx
}

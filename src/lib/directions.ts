import { kmBetween } from "@/data/spots"
import type { Spot } from "@/data/spots"

type Point = { lat: number; lng: number }

/** Deep links that open the phone's navigation app with the spot as destination. */
export function directionLinks(to: Point) {
  const ll = `${to.lat},${to.lng}`
  return {
    google: `https://www.google.com/maps/dir/?api=1&destination=${ll}&travelmode=driving`,
    waze: `https://waze.com/ul?ll=${ll}&navigate=yes`,
    apple: `https://maps.apple.com/?daddr=${ll}&dirflg=d`,
  }
}

/**
 * Rough trip estimate from straight-line distance. Roads in PH wind a lot, so
 * we pad distance by 35% and assume ~40 km/h average. Islands need a ferry.
 */
export function tripEstimate(from: Point, spot: Spot) {
  const km = kmBetween(from, spot)
  const roadKm = km * 1.35
  const mins = Math.max(5, Math.round((roadKm / 40) * 60 / 5) * 5)
  const time = mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h${mins % 60 ? ` ${mins % 60} min` : ""}`
  return { km: km < 10 ? Math.round(km * 10) / 10 : Math.round(km), roadKm: Math.round(roadKm), time, far: km > 250 }
}

/** Short plain-language note on how you actually reach the water. */
export function accessNote(spot: Spot) {
  const boatOnly = spot.kind.length === 1 && spot.kind[0] === "Boat"
  if (boatOnly) return "Boat only. Drive to the nearest port, then hire a bangka out to the spot."
  if (spot.kind.includes("Boat")) return "Fish from shore, or hire a bangka at the shoreline for the deeper water."
  return spot.water === "Freshwater" ? "Shore access. Park near the shoreline and walk in." : "Shore access. Park near the coast and walk to the rocks or beach."
}

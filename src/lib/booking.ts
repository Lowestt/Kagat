import { photos } from "@/data/photos"
import type { Photo } from "@/data/photos"
import { spots } from "@/data/spots"
import type { Spot } from "@/data/spots"
import { SERVICE_FEE } from "@/data/mock"

/** A trip a local captain or guide offers at one spot. Sample data for the prototype. */
export type Offer = {
  id: string
  spotId: string
  host: string
  title: string
  kind: "bangka" | "jigging" | "shore" | "lake"
  hours: number
  max: number
  includes: string
  price: number
  /** "boat" price covers the whole trip; "angler" is per person. */
  per: "boat" | "angler"
  rating: number
  reviews: number
  photo: Photo
  meet: string
}

export const ADDONS = [
  { id: "gear", label: "Rod and tackle rental", price: 300, per: "angler" as const },
  { id: "bait", label: "Live bait (tabukol)", price: 250, per: "trip" as const },
  { id: "lunch", label: "Packed lunch and water", price: 180, per: "angler" as const },
]

const captains = ["Kap. Romy", "Kap. Nonoy", "Kap. Jun", "Kap. Bebot", "Kap. Dodong", "Kap. Toto", "Kap. Edwin", "Kap. Ramil"]
const guides = ["Ella R.", "Mark D.", "Joy S.", "Paolo V.", "Liza M.", "Ariel C."]

/** Small deterministic hash so each spot always shows the same hosts and prices. */
function seed(id: string) {
  let h = 7
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

export function offersFor(spot: Spot): Offer[] {
  const h = seed(spot.id)
  const pick = <T,>(list: T[], k: number) => list[(h + k) % list.length]
  const rating = (k: number) => Math.round((4.6 + ((h >> k) % 4) / 10) * 10) / 10
  const reviews = (k: number) => 18 + ((h >> k) % 140)
  const area = spot.name.split(/[(,]/)[0].trim()
  const base = { spotId: spot.id }
  const out: Offer[] = []

  if (spot.water === "Freshwater") {
    out.push({
      ...base, id: `${spot.id}--lake`, kind: "lake", host: pick(guides, 1), title: "Lake guide + boat",
      hours: 4, max: 3, includes: "small boat, life vests", price: 2400 + (h % 5) * 100, per: "boat",
      rating: rating(2), reviews: reviews(3), photo: photos.lake, meet: `Boat landing, ${area}`,
    })
    out.push({
      ...base, id: `${spot.id}--shore`, kind: "shore", host: pick(guides, 4), title: "Shore guide",
      hours: 3, max: 4, includes: "local spots, rigging help", price: 0, per: "angler",
      rating: rating(5), reviews: reviews(6), photo: photos.dawnCast, meet: `Shoreline, ${area}`,
    })
    return out
  }
  if (spot.kind.includes("Boat")) {
    out.push({
      ...base, id: `${spot.id}--bangka`, kind: "bangka", host: pick(captains, 1), title: "Bangka trip",
      hours: 4, max: 4, includes: "boat, fuel, life vests", price: 3800 + (h % 8) * 150, per: "boat",
      rating: rating(2), reviews: reviews(3), photo: photos.bangka, meet: `Pier nearest ${area}`,
    })
    out.push({
      ...base, id: `${spot.id}--jigging`, kind: "jigging", host: pick(captains, 5), title: "Full-day jigging",
      hours: 8, max: 3, includes: "boat, fuel, jigging rods", price: 7500 + (h % 6) * 250, per: "boat",
      rating: rating(4), reviews: reviews(5), photo: photos.reefBoat, meet: `Pier nearest ${area}`,
    })
  }
  if (spot.kind.includes("Shore")) {
    const mangrove = /mangrove|lagoon|creek/i.test(spot.habitat)
    out.push({
      ...base, id: `${spot.id}--shore`, kind: "shore", host: pick(guides, 2),
      title: mangrove ? "Mangrove lure trip" : "Shore guide", hours: 3, max: mangrove ? 2 : 4,
      includes: mangrove ? "kayak, local spots" : "local spots, rigging help",
      price: mangrove ? 2200 : 0, per: mangrove ? "boat" : "angler",
      rating: rating(6), reviews: reviews(7), photo: mangrove ? photos.mangrove : photos.reefRocks, meet: `Shore access, ${area}`,
    })
  }
  return out
}

/** Shore trips need no boat, so there is nothing to pay: the user just reserves. Boat rentals are paid. */
export const isFree = (o: Offer) => o.price === 0

export function findOffer(id: string) {
  const spotId = id.split("--")[0]
  const spot = spots.find((s) => s.id === spotId)
  const offer = spot ? offersFor(spot).find((o) => o.id === id) : undefined
  return spot && offer ? { spot, offer } : null
}

export type Draft = {
  offerId: string
  /** yyyy-mm-dd, Asia/Manila day. */
  date: string
  /** Start time in hours, e.g. 5.5 = 5:30 AM. */
  start: number
  anglers: number
  addons: string[]
}

export type Booking = Draft & { ref: string; method: string; paidAt: string; total: number }

export function priceOf(d: Draft) {
  const found = findOffer(d.offerId)
  if (!found) return null
  const { offer } = found
  if (isFree(offer)) return { trip: 0, extras: [], fee: 0, total: 0 }
  const trip = offer.per === "boat" ? offer.price : offer.price * d.anglers
  const extras = ADDONS.filter((a) => d.addons.includes(a.id)).map((a) => ({
    label: a.per === "angler" ? `${a.label} × ${d.anglers}` : a.label,
    amount: a.per === "angler" ? a.price * d.anglers : a.price,
  }))
  const sub = trip + extras.reduce((n, e) => n + e.amount, 0)
  return { trip, extras, fee: SERVICE_FEE, total: sub + SERVICE_FEE }
}

const DRAFT = "kagat-draft"
const BOOKINGS = "kagat-bookings"

export const saveDraft = (d: Draft) => sessionStorage.setItem(DRAFT, JSON.stringify(d))
export function loadDraft(): Draft | null {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT) ?? "null")
  } catch {
    return null
  }
}

export function loadBookings(): Booking[] {
  try {
    return JSON.parse(localStorage.getItem(BOOKINGS) ?? "[]")
  } catch {
    return []
  }
}

export function confirmBooking(d: Draft, method: string): Booking {
  const p = priceOf(d)
  const b: Booking = {
    ...d,
    method,
    total: p?.total ?? 0,
    ref: `KG-${Math.floor(10000 + Math.random() * 89999)}`,
    paidAt: new Date().toISOString(),
  }
  localStorage.setItem(BOOKINGS, JSON.stringify([b, ...loadBookings()].slice(0, 20)))
  sessionStorage.removeItem(DRAFT)
  return b
}

export function cancelBooking(ref: string) {
  localStorage.setItem(BOOKINGS, JSON.stringify(loadBookings().filter((b) => b.ref !== ref)))
}

/** Next `n` days as Manila calendar dates. */
export function nextDays(n = 7) {
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" })
  const today = new Date(fmt.format(new Date()) + "T00:00:00")
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
    return {
      iso,
      label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-PH", { weekday: "short" }),
      day: d.getDate(),
      month: d.toLocaleDateString("en-PH", { month: "short" }),
    }
  })
}

/** Free cancellation until this many hours before the start. */
export const CANCEL_HOURS = 24

export function startTime(d: Pick<Draft, "date" | "start">) {
  return new Date(`${d.date}T00:00:00+08:00`).getTime() + d.start * 3600e3
}

export function cancelDeadline(d: Pick<Draft, "date" | "start">) {
  return new Date(startTime(d) - CANCEL_HOURS * 3600e3)
}

export function fmtDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric" })
}

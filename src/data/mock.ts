import { photos } from "./photos"

// Sample data for the prototype. Prices and names are placeholders.
export { spots } from "./spots"
export type { Spot } from "./spots"

export const catchesHere = [
  { local: "Talakitok", en: "trevally", n: 23 },
  { local: "Lapu-lapu", en: "grouper", n: 11 },
  { local: "Mangagat", en: "mangrove jack", n: 7 },
]

export const lures = [
  { photo: photos.minnow, name: "Silver sinking minnow, 9 cm", how: "Dawn · slow twitch", pct: 62, price: 480 },
  { photo: photos.jig, name: "Metal jig, 40 g", how: "Reef edge · speed jig", pct: 24, price: 350 },
  { photo: photos.softLure, name: "Soft plastic paddle tail", how: "Rocks · weedless", pct: 14, price: 220 },
]

export const trips = [
  {
    id: "bangka-romy",
    photo: photos.bangka,
    host: "Kap. Romy",
    title: "Bangka trip",
    place: "Calatagan",
    hours: 4,
    max: 4,
    extra: "gear included",
    targets: ["Talakitok", "Lapu-lapu"],
    rating: 4.9,
    reviews: 128,
    price: 4500,
    time: "5:00–9:00 AM",
  },
  {
    id: "mangrove-ella",
    photo: photos.mangrove,
    host: "Ella R.",
    title: "Mangrove lure trip",
    place: "Shore + kayak",
    hours: 3,
    max: 2,
    extra: "kayak included",
    targets: ["Mangagat", "Apahap"],
    rating: 4.8,
    reviews: 54,
    price: 2200,
    time: "5:30–8:30 AM",
  },
]

export const SERVICE_FEE = 180

export const peso = (n: number) =>
  "₱" + n.toLocaleString("en-PH", { maximumFractionDigits: 0 })

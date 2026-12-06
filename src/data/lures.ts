import { photos } from "./photos"
import type { Photo } from "./photos"
import type { Spot } from "./spots"
import type { Conditions } from "@/lib/conditions"

type Lure = {
  id: string
  name: string
  photo: Photo
  water: Spot["water"]
  /** Fish (local names) this lure is known to take. */
  fish: string[]
  /** Habitat keywords where it shines. */
  where: RegExp
  /** Only practical from a boat (heavy jigs, trolling). */
  boat?: boolean
  how: string
  tag: "topwater" | "jig" | "minnow" | "soft" | "light"
}

// Lure catalog for PH waters. Fit is a rule-of-thumb guide, not catch data.
const catalog: Lure[] = [
  { id: "popper", name: "Popper, 12 cm", photo: photos.minnow, water: "Saltwater", fish: ["Talakitok", "Maliputo", "Tanigue", "Lamadang"], where: /reef|rock|point|head|island|pass|break|cliff|mouth/i, how: "Dawn · loud chug over the reef edge", tag: "topwater" },
  { id: "sink-minnow", name: "Silver sinking minnow, 9 cm", photo: photos.minnow, water: "Saltwater", fish: ["Talakitok", "Maliputo", "Mangagat", "Apahap", "Ludong", "Bisugo"], where: /rock|river|mouth|cove|bay|point|coast/i, how: "Cast and slow twitch along structure", tag: "minnow" },
  { id: "metal-jig", name: "Metal jig, 40 g", photo: photos.jig, water: "Saltwater", fish: ["Talakitok", "Lapu-lapu", "Maya-maya", "Tulingan", "Tanigue"], where: /drop|deep|wall|wreck|current|channel|cliff/i, how: "Cast far, let it sink, fast retrieve", tag: "jig" },
  { id: "slow-jig", name: "Slow-pitch jig, 80 g", photo: photos.jig, water: "Saltwater", fish: ["Lapu-lapu", "Maya-maya", "Lamadang"], where: /drop|deep|20|reef|wreck|mount|wall/i, boat: true, how: "Over the drop-off · lift and flutter", tag: "jig" },
  { id: "troll", name: "Deep-diving trolling minnow, 14 cm", photo: photos.minnow, water: "Saltwater", fish: ["Tanigue", "Tulingan", "Yellowfin tuna", "Lamadang", "Barracuda"], where: /pass|channel|gulf|deep|current|bay|tuna|blue|strait/i, boat: true, how: "Troll 6–8 knots along the current line", tag: "minnow" },
  { id: "paddle", name: "Soft plastic paddle tail", photo: photos.softLure, water: "Saltwater", fish: ["Apahap", "Mangagat", "Lapu-lapu", "Bisugo"], where: /mangrove|rock|flat|sand|lagoon|creek/i, how: "Rocks and roots · rig weedless", tag: "soft" },
  { id: "suspend", name: "Suspending minnow, 7 cm", photo: photos.minnow, water: "Saltwater", fish: ["Mangagat", "Apahap"], where: /mangrove|creek|lagoon|channel|river/i, how: "Twitch and pause by the mangrove roots", tag: "minnow" },
  { id: "micro-jig", name: "Micro jig, 10 g", photo: photos.jig, water: "Saltwater", fish: ["Bisugo", "Danggit", "Talakitok", "Dibang (flying fish)"], where: /flat|bank|sand|shallow|islet/i, how: "Light rod · hop along the bottom", tag: "light" },
  { id: "spinnerbait", name: "Spinnerbait, 10 g", photo: photos.minnow, water: "Freshwater", fish: ["Largemouth bass", "Dalag"], where: /timber|reservoir|bank|rock/i, how: "Slow roll past drowned timber", tag: "minnow" },
  { id: "texas-worm", name: "Soft worm, Texas rig", photo: photos.softLure, water: "Freshwater", fish: ["Largemouth bass", "Dalag", "Kanduli"], where: /timber|reservoir|lake|pen/i, how: "Drag slowly along the bottom", tag: "soft" },
  { id: "frog", name: "Hollow frog lure", photo: photos.softLure, water: "Freshwater", fish: ["Dalag", "Largemouth bass"], where: /shallow|pen|weed|lake/i, how: "Walk it over weed and lilies", tag: "topwater" },
  { id: "river-minnow", name: "Small silver minnow, 5 cm", photo: photos.minnow, water: "Freshwater", fish: ["Maliputo", "Dalag", "Largemouth bass"], where: /river|outflow|current|bend/i, how: "Cast across the current, let it swing", tag: "minnow" },
  { id: "micro-spinner", name: "Micro spinner, 2 g", photo: photos.minnow, water: "Freshwater", fish: ["Tilapia", "Tawilis", "Carp", "Pidjanga (goby)"], where: /lake|shore|crater|highland|reservoir/i, how: "Light line · slow steady retrieve", tag: "light" },
  { id: "grub", name: "Small soft grub, 5 cm", photo: photos.softLure, water: "Freshwater", fish: ["Tilapia", "Carp", "Kanduli"], where: /lake|shore|deep|pen/i, how: "Bounce slowly near the bottom", tag: "soft" },
]

// Typical PH tackle-shop prices (₱), for the prototype's shop button.
const prices: Record<string, number> = {
  popper: 520, "sink-minnow": 480, "metal-jig": 350, "slow-jig": 650, troll: 890, paddle: 220,
  suspend: 450, "river-minnow": 260, "micro-jig": 180, spinnerbait: 320, "texas-worm": 160, frog: 380, "micro-spinner": 150, grub: 120,
}

export type LurePick = { id: string; name: string; photo: Photo; how: string; fit: number; why: string; price: number; fish: string[] }

/**
 * Rank lures for a spot from its fish, habitat and access, then nudge with
 * live conditions (calm dawn favours topwater, wind favours heavier lures).
 */
export function luresFor(spot: Spot, c?: Conditions | null, n = 3): LurePick[] {
  const shoreOnly = !spot.kind.includes("Boat")
  const scored = catalog
    .filter((l) => l.water === spot.water && !(l.boat && shoreOnly))
    .map((l) => {
      const hits = spot.fish.filter((f) => l.fish.some((lf) => f.toLowerCase().includes(lf.toLowerCase())))
      const habitat = l.where.test(spot.habitat)
      let score = hits.length * 3 + (habitat ? 2 : 0)
      const notes: string[] = []
      if (c) {
        if (l.tag === "topwater" && c.windKmh < 15) (score += 1), notes.push("calm water")
        if (l.tag === "jig" && c.windKmh >= 20) (score += 1), notes.push("holds in the wind")
        if (l.tag === "light" && c.windKmh >= 25) score -= 1
      }
      const why = [hits.slice(0, 2).join(", "), habitat ? spot.habitat.split(",")[0].toLowerCase() : "", ...notes].filter(Boolean).join(" · ")
      return { l, score, why, hits: hits.length, matched: hits }
    })
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
  return scored.map(({ l, score, why, matched }) => ({
    id: l.id,
    name: l.name,
    photo: l.photo,
    how: l.how,
    why,
    price: prices[l.id] ?? 300,
    fish: matched,
    fit: Math.max(30, Math.min(97, 50 + score * 5)),
  }))
}

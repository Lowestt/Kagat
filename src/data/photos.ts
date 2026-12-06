// Free photos from Unsplash (Unsplash License: free to use, no permission needed).
// Files live in public/photos/<file>.jpg (1200px wide) and <file>-sm.jpg (320px square).
// Credits are shown in the app on /credits.
export type Photo = { id: string; file: string; alt: string; by: string; page: string }

const p = (id: string, alt: string, by: string, slug: string) => ({
  id,
  alt,
  by,
  page: `https://unsplash.com/photos/${slug}`,
})

const raw = {
  calatagan: p("1761960084298-e02e7d2b3a40", "Rocky shoreline at sunset with an angler on the point", "_karsten", "ExDXMBG8RbI"),
  reefRocks: p("1707326781724-a659c326db30", "Sun rising over flat reef rocks at low tide", "thomascpark", "g2OVQ1CHXYU"),
  mangrove: p("1695660322090-604e63caabc7", "Kayak heading up a mangrove-lined river", "vishwasnavadak", "CMGzOZeBtg4"),
  lake: p("1673777140496-96cb00466470", "Two anglers in a small boat on a calm lake", "fakhrira", "wcxKrZ_QQ94"),
  reefBoat: p("1760720550044-3bc3fefcfdcc", "Outrigger boat anchored off a tropical island", "hdbernd", "ms5yFBQ02AY"),
  bangka: p("1764100521012-8610e9877ed3", "Filipino bangka outrigger boat on turquoise water", "hdbernd", "UwSelCiSvp0"),
  minnow: p("1604417429445-2ef33ea36574", "Hand holding a silver minnow lure", "trophytechnology", "CiYaInyTvwU"),
  jig: p("1570353825353-5daea21cdc4d", "Silver metal lure hanging over the sea", "mael_balland", "us_uPGWimAs"),
  softLure: p("1707059833911-8a3ab7b396ec", "Lure resting on mossy rocks", "sergz", "ucTF1s-DMNo"),
  baitfish: p("1623413362179-43052d1f953c", "Close-up of a small silver baitfish", "mishalibrahim", "HYaLuBqKnoE"),
  trevally: p("1777552340030-8ac481e31fc9", "Trevally swimming in blue water", "schwanebergo", "K1-E8t3WJJk"),
  dawnCast: p("1601226041388-8bbabdd6e37e", "Angler casting from the rocks at dawn", "ryanarnst", "JtRXnUNWHt4"),
}

export const photos = Object.fromEntries(
  Object.entries(raw).map(([file, ph]) => [file, { ...ph, file }]),
) as { [K in keyof typeof raw]: Photo }

/** Local file for a photo: the small square version for thumbnails, the large one otherwise. */
export function photoUrl(photo: Photo, w: number, h?: number) {
  const small = w <= 320 && (h === undefined || h <= 320)
  return `/photos/${photo.file}${small ? "-sm" : ""}.jpg`
}

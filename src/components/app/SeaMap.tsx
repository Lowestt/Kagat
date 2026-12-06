import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { DomEvent, divIcon, latLngBounds } from "leaflet"
import "leaflet/dist/leaflet.css"
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet"
import { Earth, Flame, LocateFixed, Lock, Maximize2, Minimize2, Minus, Navigation, Plus } from "lucide-react"
import { kmBetween } from "@/data/spots"
import type { Spot } from "@/data/spots"
import { biteClasses, biteLevel } from "@/lib/bite"

const PH_BOUNDS = latLngBounds([4.6, 116.9], [21.1, 126.6])

/** Zoom level at which pins switch from coloured dots to numbered badges. */
const DETAIL_ZOOM = 7

function icon(score: number, compact: boolean) {
  const lvl = biteLevel(score)
  if (compact) {
    const size = lvl === "hot" ? 18 : 13
    return divIcon({
      className: "",
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2],
      html: `<span class="kagat-dot ${lvl === "hot" ? "kagat-pin-hot" : ""} ${biteClasses[lvl]}" style="width:${size}px;height:${size}px"></span>`,
    })
  }
  const size = lvl === "hot" ? 38 : 30
  return divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<span class="kagat-pin ${lvl === "hot" ? "kagat-pin-hot" : ""} ${biteClasses[lvl]}" style="width:${size}px;height:${size}px">${score}</span>`,
  })
}

const homeIcon = divIcon({
  className: "",
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  html: `<span class="kagat-home" aria-label="Your location"></span>`,
})

/** Re-frames the map whenever the visible set of spots changes. */
function FitToSpots({ spots, near, me, focus }: { spots: Spot[]; near: boolean; me: LatLng; focus?: LatLng | null }) {
  const map = useMap()
  const center = focus ?? me
  const key = spots.map((s) => s.id).join() + (near ? `@${center.lat.toFixed(3)},${center.lng.toFixed(3)}` : "")
  useEffect(() => {
    if (near) {
      // For a town, frame the spots right around it; farther ones stay a pan away.
      const close = focus ? spots.filter((s) => kmBetween(center, s) <= 8) : spots
      const pts: [number, number][] = [[center.lat, center.lng], ...(close.length >= 2 ? close : spots).map((s) => [s.lat, s.lng] as [number, number])]
      map.flyToBounds(latLngBounds(pts), { padding: [36, 36], duration: 0.8, maxZoom: focus ? 13 : 11 })
    } else if (spots.length) {
      map.flyToBounds(latLngBounds(spots.map((s) => [s.lat, s.lng])), { padding: [28, 28], duration: 0.8, maxZoom: 9 })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, near])
  return null
}

/** Leaflet needs a nudge when its container changes size. */
function Resize({ when }: { when: unknown }) {
  const map = useMap()
  useEffect(() => {
    map.invalidateSize()
    const t = setTimeout(() => map.invalidateSize(), 200)
    return () => clearTimeout(t)
  }, [map, when])
  return null
}

function ZoomWatcher({ onZoom }: { onZoom: (z: number) => void }) {
  const map = useMapEvents({ zoomend: () => onZoom(map.getZoom()) })
  useEffect(() => {
    onZoom(map.getZoom())
  }, [map, onZoom])
  return null
}

function LocateButton({ me, fix, onLocate, locating }: { me: LatLng; fix: number; onLocate: () => void; locating: boolean }) {
  const map = useMap()
  // After a tap, follow each new fix while the location is being refined.
  const following = useRef(false)
  useEffect(() => {
    if (!following.current) return
    const zoom = me.accuracy == null ? 13 : me.accuracy <= 60 ? 16 : me.accuracy <= 500 ? 14 : 12
    map.flyTo([me.lat, me.lng], zoom, { duration: 0.8 })
    if (!locating) following.current = false
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fix, locating])
  return (
    <button
      type="button"
      aria-label="Center on my location"
      aria-busy={locating}
      onClick={() => {
        following.current = true
        onLocate()
      }}
      className="absolute top-3 right-3 z-[1000] grid size-11 cursor-pointer place-items-center rounded-full bg-card text-primary shadow-md"
    >
      <LocateFixed className={locating ? "size-5 animate-pulse" : "size-5"} />
    </button>
  )
}

/** Zoom in / zoom out, plus a button that zooms all the way out to the whole Philippines. */
function ZoomControls({ zoom, full, onFull }: { zoom: number; full: boolean; onFull: () => void }) {
  const map = useMap()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Keep taps on the buttons from also panning or double-click-zooming the map.
    if (ref.current) DomEvent.disableClickPropagation(ref.current)
  }, [])
  const atMin = zoom <= map.getMinZoom()
  const atMax = zoom >= map.getMaxZoom()
  const btn =
    "grid size-11 cursor-pointer place-items-center text-foreground transition-colors hover:bg-muted active:bg-muted disabled:cursor-default disabled:text-muted-foreground/50 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
  return (
    <div ref={ref} className="absolute top-[4.25rem] right-3 z-[1000] flex flex-col items-end gap-2">
      <div role="group" aria-label="Map zoom" className="flex flex-col overflow-hidden rounded-full bg-card shadow-md">
        <button type="button" aria-label="Zoom in" disabled={atMax} onClick={() => map.zoomIn()} className={btn}>
          <Plus className="size-5" aria-hidden="true" />
        </button>
        <span className="mx-2.5 h-px bg-border" aria-hidden="true" />
        <button type="button" aria-label="Zoom out" disabled={atMin} onClick={() => map.zoomOut()} className={btn}>
          <Minus className="size-5" aria-hidden="true" />
        </button>
      </div>
      <button
        type="button"
        aria-label="Zoom out to the whole Philippines"
        title="Whole Philippines"
        onClick={() => map.flyToBounds(PH_BOUNDS, { duration: 0.8 })}
        className={`${btn} rounded-full bg-card shadow-md`}
      >
        <Earth className="size-[1.125rem]" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={full ? "Exit full screen map" : "Full screen map"}
        aria-pressed={full}
        title={full ? "Exit full screen" : "Full screen"}
        onClick={onFull}
        className={`${btn} rounded-full bg-card shadow-md`}
      >
        {full ? <Minimize2 className="size-[1.125rem]" aria-hidden="true" /> : <Maximize2 className="size-[1.125rem]" aria-hidden="true" />}
      </button>
    </div>
  )
}

type LatLng = { lat: number; lng: number; accuracy?: number }

export function SeaMap({
  spots,
  frame,
  me,
  fix = 0,
  near = false,
  locating = false,
  onLocate,
  onHotZones,
  focus,
}: {
  spots: Spot[]
  /** The spots to frame the map around; defaults to all of `spots`. */
  frame?: Spot[]
  me: LatLng
  /** Changes on every new device fix (see useLocation). */
  fix?: number
  near?: boolean
  locating?: boolean
  onLocate: () => void
  onHotZones: () => void
  /** A town the user picked: the map frames it instead of the user's location. */
  focus?: (LatLng & { name: string }) | null
}) {
  const [zoom, setZoom] = useState(5)
  const compact = zoom < DETAIL_ZOOM
  const [full, setFull] = useState(false)

  // Full screen like a maps app: Esc or the phone's Back button closes it.
  useEffect(() => {
    if (!full) return
    history.pushState({ ...history.state, kagatMap: true }, "")
    const onPop = () => setFull(false)
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && history.back()
    window.addEventListener("popstate", onPop)
    window.addEventListener("keydown", onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("popstate", onPop)
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = overflow
    }
  }, [full])
  const toggleFull = () => (full ? history.back() : setFull(true))
  const markers = useMemo(
    () => [...spots].sort((a, b) => a.score - b.score), // hottest drawn on top
    [spots],
  )
  return (
    <div
      className={
        full
          ? "kagat-map fixed inset-0 isolate z-[2000] mx-auto h-dvh max-w-[440px] overflow-hidden bg-[#cfe9f1] dark:bg-[#0c2c3a]"
          : "kagat-map relative isolate z-0 h-[72dvh] max-h-[760px] min-h-[440px] overflow-hidden border-y bg-[#cfe9f1] dark:bg-[#0c2c3a]"
      }
    >
      <MapContainer
        bounds={PH_BOUNDS}
        maxBounds={PH_BOUNDS.pad(0.6)}
        minZoom={5}
        zoomControl={false}
        attributionControl
        className="size-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        {me.accuracy != null && me.accuracy > 15 && (
          <Circle
            center={[me.lat, me.lng]}
            radius={me.accuracy}
            interactive={false}
            pathOptions={{ color: "#0a6c87", weight: 1, fillColor: "#0a6c87", fillOpacity: 0.12 }}
          />
        )}
        <Marker position={[me.lat, me.lng]} icon={homeIcon} interactive={false} keyboard={false} zIndexOffset={1000} />
        {markers.map((s) => (
          <Marker key={s.id} position={[s.lat, s.lng]} icon={icon(s.score, compact)} title={`${s.name}, bite score ${s.score}`}>
            <Popup>
              <div className="min-w-44 space-y-1 font-sans">
                <div className="text-[0.6875rem] font-bold tracking-wide text-muted-foreground uppercase">
                  {s.province} · {s.km} km
                </div>
                <div className="text-base leading-tight font-extrabold text-foreground">{s.name}</div>
                <div className="text-xs text-muted-foreground">{s.fish.join(" · ")}</div>
                <Link
                  to={`/spot/${s.id}`}
                  className="mt-2 flex h-9 items-center justify-center rounded-lg bg-primary text-sm font-semibold !text-primary-foreground"
                >
                  Score {s.score} · View spot
                </Link>
                <Link
                  to={`/spot/${s.id}?go=directions`}
                  className="mt-1.5 flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border text-sm font-semibold !text-foreground"
                >
                  <Navigation className="size-4" aria-hidden="true" /> Directions
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
        {focus && (
          <Marker
            position={[focus.lat, focus.lng]}
            interactive={false}
            keyboard={false}
            zIndexOffset={900}
            icon={divIcon({
              className: "",
              iconSize: [0, 0],
              html: `<span class="kagat-town">${focus.name.replace(/[<>&]/g, "")}</span>`,
            })}
          />
        )}
        <FitToSpots spots={frame ?? spots} near={near} me={me} focus={focus} />
        <ZoomWatcher onZoom={setZoom} />
        <LocateButton me={me} fix={fix} onLocate={onLocate} locating={locating} />
        <ZoomControls zoom={zoom} full={full} onFull={toggleFull} />
        <Resize when={full} />
      </MapContainer>

      <button
        type="button"
        onClick={onHotZones}
        className="absolute bottom-7 left-3 z-[1000] inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-deep px-3.5 text-xs font-bold text-deep-foreground shadow-lg transition-opacity hover:opacity-90"
      >
        <Flame className="size-4 text-pro" aria-hidden="true" />
        Hot zones (72 h)
        <Lock className="size-3.5 opacity-70" aria-hidden="true" />
      </button>

      <div className="pointer-events-none absolute top-3 left-3 z-[1000] flex items-center gap-2 rounded-full bg-card/90 px-3 py-1.5 text-[0.6875rem] font-semibold text-muted-foreground shadow-sm backdrop-blur">
        {spots.length} spots{compact ? " · zoom for scores" : " · Bite score"}
        <span className="flex gap-0.5" aria-hidden="true">
          <i className="size-2.5 rounded-full bg-low" />
          <i className="size-2.5 rounded-full bg-fair" />
          <i className="size-2.5 rounded-full bg-good" />
          <i className="size-2.5 rounded-full bg-hot" />
        </span>
      </div>
    </div>
  )
}

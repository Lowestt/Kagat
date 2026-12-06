import { useEffect } from "react"
import { divIcon, latLngBounds } from "leaflet"
import "leaflet/dist/leaflet.css"
import { MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet"
import type { Route } from "@/lib/route"

const meIcon = divIcon({ className: "", iconSize: [18, 18], iconAnchor: [9, 9], html: `<span class="kagat-home"></span>` })
const spotIcon = divIcon({
  className: "",
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  html: `<span class="kagat-pin kagat-pin-hot bg-hot text-white" style="width:30px;height:30px"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M2 9c2 0 3 1.5 4.5 3C5 13.5 4 15 2 15"/></svg></span>`,
})

function Fit({ pts }: { pts: [number, number][] }) {
  const map = useMap()
  useEffect(() => {
    if (pts.length > 1) map.fitBounds(latLngBounds(pts), { padding: [24, 24] })
  }, [map, pts])
  return null
}

/** Small, static-feeling map of the drive from the user to the spot. */
export function RouteMap({ from, to, route }: { from: { lat: number; lng: number }; to: { lat: number; lng: number }; route: Route | null }) {
  const line = route?.line ?? []
  const end = line.length ? line[line.length - 1] : null
  const pts: [number, number][] = [[from.lat, from.lng], [to.lat, to.lng], ...(end ? [end] : [])]
  return (
    <div className="kagat-map relative z-0 h-[48dvh] max-h-[460px] min-h-72 overflow-hidden rounded-2xl border" role="img" aria-label={route ? `Route map, ${route.km} km by road` : "Route map"}>
      <MapContainer
        center={[to.lat, to.lng]}
        zoom={10}
        zoomControl={false}
        attributionControl
        scrollWheelZoom={false}
        className="size-full"
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · Route: OSRM' />
        {line.length > 1 && (
          <>
            <Polyline positions={line} pathOptions={{ className: "kagat-route-casing", weight: 8 }} />
            <Polyline positions={line} pathOptions={{ className: "kagat-route", weight: 5 }} />
          </>
        )}
        {!route && (
          <Polyline positions={[[from.lat, from.lng], [to.lat, to.lng]]} pathOptions={{ className: "kagat-route-gap", weight: 3, dashArray: "4 6" }} />
        )}
        {end && (
          <Polyline positions={[end, [to.lat, to.lng]]} pathOptions={{ className: "kagat-route-gap", weight: 3, dashArray: "4 6" }} />
        )}
        <Marker position={[from.lat, from.lng]} icon={meIcon} />
        <Marker position={[to.lat, to.lng]} icon={spotIcon} />
        <Fit pts={pts} />
      </MapContainer>
    </div>
  )
}

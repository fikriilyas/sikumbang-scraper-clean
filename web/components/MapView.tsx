'use client'

import { useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'

const MapContainer = dynamic(
  () => import('react-leaflet').then((m) => m.MapContainer),
  { ssr: false }
)
const TileLayer = dynamic(
  () => import('react-leaflet').then((m) => m.TileLayer),
  { ssr: false }
)
const Marker = dynamic(
  () => import('react-leaflet').then((m) => m.Marker),
  { ssr: false }
)
const Popup = dynamic(
  () => import('react-leaflet').then((m) => m.Popup),
  { ssr: false }
)
const Circle = dynamic(
  () => import('react-leaflet').then((m) => m.Circle),
  { ssr: false }
)

interface MarkerData {
  id_lokasi: string
  nama_perumahan: string
  provinsi: string
  kabupaten: string
  koordinat: string | null
  sisa: number
  harga_min: number | null
  foto_url: string | null
  distance?: number
}

interface MapViewProps {
  markers: MarkerData[]
  userLocation?: { lat: number; lng: number } | null
  onMarkerClick?: (id: string) => void
  centerOnUser?: boolean
  className?: string
}

export default function MapView({ markers, userLocation, onMarkerClick, centerOnUser, className = '' }: MapViewProps) {
  const mapRef = useRef<any>(null)

  useEffect(() => {
    if (centerOnUser && userLocation && mapRef.current) {
      mapRef.current.flyTo([userLocation.lat, userLocation.lng], 10)
    }
  }, [centerOnUser, userLocation])

  const validMarkers = markers.filter((m) => m.koordinat)

  const parsedMarkers = validMarkers.map((m) => {
    const parts = m.koordinat!.split(',').map((s) => parseFloat(s.trim()))
    if (parts.length !== 2 || isNaN(parts[0]) || isNaN(parts[1])) return null
    return { ...m, lat: parts[0], lng: parts[1] }
  }).filter(Boolean) as (MarkerData & { lat: number; lng: number })[]

  const center = userLocation
    ? [userLocation.lat, userLocation.lng]
    : parsedMarkers.length > 0
      ? [parsedMarkers[0].lat, parsedMarkers[0].lng]
      : [-2.5, 118]

  function getMarkerColor(sisa: number): string {
    if (sisa > 50) return '#28a745'
    if (sisa > 10) return '#f7ca18'
    return '#dc3545'
  }

  return (
    <div className={`rounded-xl overflow-hidden border border-gray-200 shadow-sm ${className}`}>
      <MapContainer
        center={center as [number, number]}
        zoom={5}
        className="w-full h-full min-h-[400px]"
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {userLocation && (
          <>
            <Circle
              center={[userLocation.lat, userLocation.lng]}
              radius={50}
              pathOptions={{ color: '#2563eb', fillColor: '#3b82f6', fillOpacity: 0.3 }}
            />
            <Marker position={[userLocation.lat, userLocation.lng]}>
              <Popup>Lokasi Anda</Popup>
            </Marker>
          </>
        )}

        {parsedMarkers.map((m) => (
          <Marker
            key={m.id_lokasi}
            position={[m.lat, m.lng]}
            icon={L.divIcon({
              className: 'custom-marker',
              html: `<div style="
                background: ${getMarkerColor(m.sisa)};
                width: 28px; height: 28px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 2px 6px rgba(0,0,0,0.3);
                display: flex; align-items: center; justify-content: center;
                color: white; font-size: 10px; font-weight: bold;
              ">${m.sisa}</div>`,
              iconSize: [28, 28],
              iconAnchor: [14, 14],
              popupAnchor: [0, -14],
            })}
          >
            <Popup>
              <div className="text-sm max-w-[200px]">
                <p className="font-bold text-primary">{m.nama_perumahan}</p>
                <p className="text-gray-500 text-xs">{m.kabupaten}, {m.provinsi}</p>
                {m.harga_min && <p className="text-gray-700">Mulai Rp {(m.harga_min / 1e6).toFixed(0)}jt</p>}
                <p className="font-semibold">{m.sisa} unit tersisa</p>
                {m.distance !== undefined && (
                  <p className="text-blue-600 text-xs">{m.distance < 1 ? `${Math.round(m.distance * 1000)}m` : `${m.distance.toFixed(1)}km`} dari Anda</p>
                )}
                <button
                  onClick={() => onMarkerClick?.(m.id_lokasi)}
                  className="mt-1 text-xs bg-primary text-white px-2 py-1 rounded hover:bg-primary/80"
                >
                  Lihat Detail
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

// Leaflet needs to be imported for the icon
import L from 'leaflet'

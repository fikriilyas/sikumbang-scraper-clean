'use client'

import { useEffect, useRef } from 'react'

interface MapSingleProps {
  koordinat: string | null
  nama: string
}

export default function MapSingle({ koordinat, nama }: MapSingleProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<any>(null)
  const initializing = useRef(false)

  useEffect(() => {
    if (!koordinat || !mapRef.current || mapInstance.current || initializing.current) return
    initializing.current = true

    const lat = Number(koordinat.split(',')[0])
    const lng = Number(koordinat.split(',')[1])
    if (isNaN(lat) || isNaN(lng)) { initializing.current = false; return }

    const initMap = async () => {
      if (!mapRef.current) { initializing.current = false; return }
      const L = (await import('leaflet')).default
      mapInstance.current = L.map(mapRef.current, {
        center: [lat, lng],
        zoom: 15,
        scrollWheelZoom: false,
      })
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
      }).addTo(mapInstance.current)
      L.marker([lat, lng]).addTo(mapInstance.current).bindPopup(nama)
      initializing.current = false
    }

    initMap()

    return () => {
      initializing.current = false
      if (mapInstance.current) {
        mapInstance.current.remove()
        mapInstance.current = null
      }
    }
  }, [koordinat, nama])

  if (!koordinat) return null

  return <div ref={mapRef} className="w-full h-full rounded-lg" />
}

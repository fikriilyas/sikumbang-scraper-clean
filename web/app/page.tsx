'use client'

import { useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import FilterPanel, { FilterState } from '@/components/FilterPanel'
import LokasiCard from '@/components/LokasiCard'
import SearchBar from '@/components/SearchBar'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

const defaultFilters: FilterState = {
  search: '',
  provinsi: '',
  kabupaten: '',
  harga_min: '',
  harga_max: '',
  luas_tanah_min: '',
  luas_bangunan_min: '',
  kamar_tidur: '',
  sisa_only: true,
  sort: 'sisa_desc',
}

interface LokasiItem {
  id_lokasi: string
  nama_perumahan: string
  provinsi: string
  kabupaten: string
  kecamatan: string
  developer: string
  foto_url: string | null
  koordinat: string | null
  subsidi: number
  terjual: number
  sisa: number
  harga_min: number | null
  luas_tanah_min: number | null
  luas_bangunan_min: number | null
  distance?: number
}

export default function HomePage() {
  const router = useRouter()
  const [lokasi, setLokasi] = useState<LokasiItem[]>([])
  const [markers, setMarkers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [filters, setFilters] = useState<FilterState>(defaultFilters)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [isLocating, setIsLocating] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [showMap, setShowMap] = useState(true)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('compare_ids')
      if (saved) setCompareIds(JSON.parse(saved))
    } catch {}
  }, [])

  useEffect(() => {
    localStorage.setItem('compare_ids', JSON.stringify(compareIds))
  }, [compareIds])

  const fetchData = useCallback(async (f: FilterState, p: number, loc?: { lat: number; lng: number } | null) => {
    setLoading(true)
    const params = new URLSearchParams()
    if (f.search) params.set('search', f.search)
    if (f.provinsi) params.set('provinsi', f.provinsi)
    if (f.kabupaten) params.set('kabupaten', f.kabupaten)
    if (f.harga_min) params.set('harga_min', f.harga_min)
    if (f.harga_max) params.set('harga_max', f.harga_max)
    if (f.luas_tanah_min) params.set('luas_tanah_min', f.luas_tanah_min)
    if (f.luas_bangunan_min) params.set('luas_bangunan_min', f.luas_bangunan_min)
    if (f.kamar_tidur) params.set('kamar_tidur', f.kamar_tidur)
    params.set('sisa_only', String(f.sisa_only))
    params.set('sort', f.sort)
    params.set('page', String(p))
    params.set('per_page', '20')
    if (loc) {
      params.set('lat', String(loc.lat))
      params.set('lng', String(loc.lng))
    }

    try {
      const res = await fetch(`/api/lokasi?${params}`)
      const data = await res.json()
      setLokasi(data.data || [])
      setTotal(data.total || 0)
      setTotalPages(data.total_pages || 1)
    } catch {
      setLokasi([])
    }
    setLoading(false)
  }, [])

  const fetchMarkers = useCallback(async (loc?: { lat: number; lng: number } | null) => {
    try {
      const res = await fetch('/api/lokasi?action=markers')
      const data = await res.json()
      if (loc) {
        const markersWithDistance = data.map((m: any) => {
          if (m.koordinat) {
            const parts = m.koordinat.split(',').map(Number)
            if (parts.length === 2) {
              const R = 6371
              const dLat = (parts[0] - loc.lat) * Math.PI / 180
              const dLng = (parts[1] - loc.lng) * Math.PI / 180
              const a = Math.sin(dLat / 2) ** 2 + Math.cos(loc.lat * Math.PI / 180) * Math.cos(parts[0] * Math.PI / 180) * Math.sin(dLng / 2) ** 2
              m.distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
            }
          }
          return m
        })
        setMarkers(markersWithDistance)
      } else {
        setMarkers(data)
      }
    } catch {
      setMarkers([])
    }
  }, [])

  useEffect(() => {
    const effectiveLoc = userLocation
    const effectiveSort = userLocation ? 'jarak' : filters.sort
    const effectiveFilters = { ...filters, sort: effectiveSort }
    setFilters(effectiveFilters)
    fetchData(effectiveFilters, page, effectiveLoc)
  }, [page])

  useEffect(() => {
    fetchMarkers(userLocation)
  }, [userLocation])

  const handleFilter = (f: FilterState) => {
    const effectiveSort = userLocation ? 'jarak' : f.sort
    setFilters({ ...f, sort: effectiveSort })
    setPage(1)
    fetchData({ ...f, sort: effectiveSort }, 1, userLocation)
  }

  const handleSearch = (query: string) => {
    const newFilters = { ...filters, search: query }
    setFilters(newFilters)
    setPage(1)
    fetchData(newFilters, 1, userLocation)
  }

  const handleLocateMe = () => {
    if (userLocation) {
      setUserLocation(null)
      setFilters((prev) => ({ ...prev, sort: 'sisa_desc' }))
      fetchData({ ...filters, sort: 'sisa_desc' }, 1, null)
      return
    }
    if (!navigator.geolocation) return
    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setUserLocation(loc)
        setIsLocating(false)
        const newFilters = { ...filters, sort: 'jarak' }
        setFilters(newFilters)
        setPage(1)
        fetchData(newFilters, 1, loc)
      },
      () => {
        setIsLocating(false)
        alert('Tidak dapat mengakses lokasi. Pastikan izin GPS diaktifkan.')
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= 3) return prev
      return [...prev, id]
    })
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <FilterPanel
        onFilter={handleFilter}
        initialFilters={filters}
        isOpen={filterOpen}
        onClose={() => setFilterOpen(false)}
      />

      <div className="flex-1 min-w-0">
        <SearchBar
          onSearch={handleSearch}
          onToggleFilter={() => setFilterOpen(!filterOpen)}
          onLocateMe={handleLocateMe}
          isLocating={isLocating}
          userLocation={userLocation}
          totalResults={total}
        />

        <div className="max-w-7xl mx-auto px-4 py-4">
          {showMap && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-gray-700 text-sm">Peta Lokasi</h2>
                <button
                  onClick={() => setShowMap(false)}
                  className="text-xs text-gray-400 hover:text-gray-600"
                >
                  Sembunyikan peta
                </button>
              </div>
              <div className="h-[350px] md:h-[420px]">
                <MapView
                  markers={markers}
                  userLocation={userLocation}
                  centerOnUser={!!userLocation}
                  onMarkerClick={(id) => router.push(`/rumah/${id}`)}
                  className="h-full"
                />
              </div>
            </div>
          )}

          {!showMap && (
            <button
              onClick={() => setShowMap(true)}
              className="mb-4 text-xs text-primary hover:underline"
            >
              Tampilkan peta
            </button>
          )}

          {compareIds.length > 0 && (
            <div className="mb-4 bg-accent/10 border border-accent rounded-lg px-4 py-2 flex items-center justify-between">
              <span className="text-sm text-primary font-medium">
                {compareIds.length} dipilih untuk dibandingkan
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => router.push(`/compare?ids=${compareIds.join(',')}`)}
                  className="text-xs bg-primary text-white px-3 py-1.5 rounded-lg hover:bg-primary/90"
                >
                  Bandingkan
                </button>
                <button
                  onClick={() => setCompareIds([])}
                  className="text-xs text-gray-500 hover:text-gray-700"
                >
                  Hapus
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl border border-gray-200 animate-pulse">
                  <div className="h-40 bg-gray-200 rounded-t-xl" />
                  <div className="p-3 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : lokasi.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <p className="text-lg font-medium">Tidak ada rumah ditemukan</p>
              <p className="text-sm">Coba ubah filter atau kata kunci pencarian</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {lokasi.map((item) => (
                <LokasiCard
                  key={item.id_lokasi}
                  {...item}
                  compareIds={compareIds}
                  onToggleCompare={toggleCompare}
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8 pb-8">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
              >
                Sebelumnya
              </button>
              <span className="text-sm text-gray-600">
                Halaman {page} dari {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
              >
                Selanjutnya
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

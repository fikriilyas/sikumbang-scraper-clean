'use client'

import { useState, useEffect } from 'react'

interface FilterPanelProps {
  onFilter: (filters: FilterState) => void
  initialFilters?: FilterState
  isOpen: boolean
  onClose: () => void
}

export interface FilterState {
  search: string
  provinsi: string
  kabupaten: string
  harga_min: string
  harga_max: string
  luas_tanah_min: string
  luas_bangunan_min: string
  kamar_tidur: string
  sisa_only: boolean
  sort: string
}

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

export default function FilterPanel({ onFilter, initialFilters, isOpen, onClose }: FilterPanelProps) {
  const [f, setF] = useState<FilterState>(initialFilters || defaultFilters)
  const [provinsiList, setProvinsiList] = useState<string[]>([])
  const [kabupatenList, setKabupatenList] = useState<string[]>([])

  useEffect(() => {
    fetch('/api/lokasi?action=provinsi').then((r) => r.json()).then(setProvinsiList)
  }, [])

  useEffect(() => {
    if (f.provinsi) {
      fetch(`/api/lokasi?action=kabupaten&provinsi=${f.provinsi}`)
        .then((r) => r.json()).then(setKabupatenList)
    } else {
      setKabupatenList([])
    }
  }, [f.provinsi])

  const apply = () => {
    onFilter({ ...f })
    onClose()
  }

  const reset = () => {
    setF(defaultFilters)
    onFilter(defaultFilters)
    onClose()
  }

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={onClose} />
      )}
      <aside className={`fixed md:sticky top-16 md:top-20 z-50 md:z-10 w-72 md:w-64 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 p-4 overflow-y-auto transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-primary text-lg">Filter</h2>
          <button onClick={onClose} className="md:hidden text-gray-400 hover:text-gray-600">&times;</button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Provinsi</label>
            <select
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
              value={f.provinsi}
              onChange={(e) => setF({ ...f, provinsi: e.target.value, kabupaten: '' })}
            >
              <option value="">Semua Provinsi</option>
              {provinsiList.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Kabupaten/Kota</label>
            <select
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
              value={f.kabupaten}
              onChange={(e) => setF({ ...f, kabupaten: e.target.value })}
              disabled={!f.provinsi}
            >
              <option value="">Semua Kabupaten</option>
              {kabupatenList.map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Range Harga (Rp)</label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                className="w-full border border-gray-300 rounded-lg px-2 py-2 text-sm"
                value={f.harga_min}
                onChange={(e) => setF({ ...f, harga_min: e.target.value })}
              />
              <input
                type="number"
                placeholder="Max"
                className="w-full border border-gray-300 rounded-lg px-2 py-2 text-sm"
                value={f.harga_max}
                onChange={(e) => setF({ ...f, harga_max: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Luas Tanah Min (m²)</label>
            <input
              type="number"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              value={f.luas_tanah_min}
              onChange={(e) => setF({ ...f, luas_tanah_min: e.target.value })}
              placeholder="Contoh: 60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Luas Bangunan Min (m²)</label>
            <input
              type="number"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              value={f.luas_bangunan_min}
              onChange={(e) => setF({ ...f, luas_bangunan_min: e.target.value })}
              placeholder="Contoh: 30"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Kamar Tidur</label>
            <select
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              value={f.kamar_tidur}
              onChange={(e) => setF({ ...f, kamar_tidur: e.target.value })}
            >
              <option value="">Semua</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="sisa_only"
              className="rounded"
              checked={f.sisa_only}
              onChange={(e) => setF({ ...f, sisa_only: e.target.checked })}
            />
            <label htmlFor="sisa_only" className="text-sm text-gray-700">Hanya yang tersedia</label>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Urutkan</label>
            <select
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              value={f.sort}
              onChange={(e) => setF({ ...f, sort: e.target.value })}
            >
              <option value="terbaru">Terbaru</option>
              <option value="sisa_desc">Sisa Terbanyak</option>
              <option value="harga_asc">Harga Termurah</option>
              <option value="harga_desc">Harga Termahal</option>
              <option value="jarak">Jarak Terdekat</option>
            </select>
          </div>
        </div>

        <div className="mt-6 space-y-2">
          <button
            onClick={apply}
            className="w-full bg-primary text-white py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Terapkan Filter
          </button>
          <button
            onClick={reset}
            className="w-full text-gray-500 py-2 rounded-lg text-sm hover:text-gray-700 transition-colors"
          >
            Reset
          </button>
        </div>
      </aside>
    </>
  )
}

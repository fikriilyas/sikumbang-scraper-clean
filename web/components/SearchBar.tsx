'use client'

import { useState, useCallback } from 'react'
import type { FilterState } from './FilterPanel'

interface SearchBarProps {
  onSearch: (query: string) => void
  onToggleFilter: () => void
  onLocateMe: () => void
  isLocating: boolean
  userLocation: { lat: number; lng: number } | null
  totalResults: number
}

export default function SearchBar({ onSearch, onToggleFilter, onLocateMe, isLocating, userLocation, totalResults }: SearchBarProps) {
  const [query, setQuery] = useState('')

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    onSearch(query)
  }, [query, onSearch])

  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleFilter}
            className="md:hidden p-2 text-gray-500 hover:text-primary hover:bg-gray-100 rounded-lg"
            title="Filter"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
          </button>

          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Cari perumahan, lokasi, atau developer..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="bg-primary text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            Cari
          </button>

          <button
            type="button"
            onClick={onLocateMe}
            disabled={isLocating}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-sm border transition-colors ${
              userLocation
                ? 'bg-blue-50 border-blue-300 text-blue-700'
                : 'border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
            title="Cari berdasarkan lokasi saya"
          >
            {isLocating ? (
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            )}
            <span className="hidden sm:inline">{userLocation ? 'Lokasi Aktif' : 'Lokasi Saya'}</span>
          </button>
        </form>

        <div className="mt-2 text-xs text-gray-500">
          {totalResults > 0 ? `${totalResults} rumah subsidi ditemukan` : 'Memuat...'}
          {userLocation && ' — diurutkan berdasarkan jarak terdekat'}
        </div>
      </div>
    </div>
  )
}

'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'

interface NavbarProps {
  compareCount?: number
}

export default function Navbar() {
  const [compareCount, setCompareCount] = useState(0)
  const [compareHref, setCompareHref] = useState('/compare')

  useEffect(() => {
    const update = () => {
      try {
        const ids: string[] = JSON.parse(localStorage.getItem('compare_ids') || '[]')
        setCompareCount(ids.length)
        setCompareHref(ids.length > 0 ? `/compare?ids=${ids.join(',')}` : '/compare')
      } catch { setCompareCount(0); setCompareHref('/compare') }
    }
    update()
    window.addEventListener('storage', update)
    const interval = setInterval(update, 1000)
    return () => { window.removeEventListener('storage', update); clearInterval(interval) }
  }, [])

  return (
    <nav className="bg-primary text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <svg className="w-7 h-7 text-accent" fill="currentColor" viewBox="0 0 24 24">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
          </svg>
          <span className="text-lg font-bold tracking-tight">
            Rumah<span className="text-accent">Subsidi</span>
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/" className="text-sm hover:text-accent transition-colors">
            Beranda
          </Link>
          <Link href={compareHref} className="relative text-sm hover:text-accent transition-colors">
            Bandingkan
            {compareCount > 0 && (
              <span className="absolute -top-2 -right-4 bg-accent text-primary text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {compareCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  )
}

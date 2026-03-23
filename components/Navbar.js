'use client'

import { usePathname } from 'next/navigation'

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard', desc: 'Ringkasan stok dan aset Anda' },
  '/products': { title: 'Manajemen Produk', desc: 'Kelola data produk dan stok' },
  '/transactions': { title: 'Transaksi Stok', desc: 'Riwayat masuk dan keluar barang' },
}

export default function Navbar() {
  const pathname = usePathname()
  const page = PAGE_TITLES[pathname] || { title: 'Meventory', desc: '' }

  return (
    <header className="bg-white border-b border-surface-100 px-6 py-4 flex items-center justify-between">
      <div>
        <h2 className="text-lg font-bold text-surface-900" style={{ fontFamily: 'Sora, sans-serif' }}>
          {page.title}
        </h2>
        {page.desc && <p className="text-sm text-surface-400 mt-0.5">{page.desc}</p>}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-surface-400 hidden sm:block">
          {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </span>
      </div>
    </header>
  )
}

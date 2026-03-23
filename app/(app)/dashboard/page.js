'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { formatRupiah, formatDate, calcDashboardStats, isLowStock } from '@/utils/helpers'
import StatCard from '@/components/StatCard'
import LoadingSpinner from '@/components/LoadingSpinner'
import Link from 'next/link'

export default function DashboardPage() {
  const [products, setProducts] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      const [{ data: prods }, { data: txns }] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('transactions').select('*, products(name)').order('date', { ascending: false }).limit(8),
      ])
      setProducts(prods || [])
      setTransactions(txns || [])
      setLoading(false)
    }
    fetchData()
  }, [])

  if (loading) return <LoadingSpinner text="Memuat dashboard..." />

  const { totalProducts, totalStock, totalValue, lowStockCount } = calcDashboardStats(products)
  const lowStockProducts = products.filter(p => isLowStock(p.stock_quantity))

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Produk"
          value={totalProducts}
          subtitle="Jenis produk terdaftar"
          color="blue"
          icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          }
        />
        <StatCard
          title="Total Stok"
          value={totalStock.toLocaleString('id-ID')}
          subtitle="Jumlah unit keseluruhan"
          color="green"
          icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
          }
        />
        <StatCard
          title="Nilai Aset"
          value={formatRupiah(totalValue)}
          subtitle="Total nilai inventori"
          color="amber"
          icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          title="Stok Rendah"
          value={lowStockCount}
          subtitle="Produk perlu restock"
          color={lowStockCount > 0 ? 'red' : 'green'}
          icon={
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <div className="xl:col-span-2 card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-surface-100">
            <h3 className="font-bold text-surface-900 text-sm" style={{ fontFamily: 'Sora, sans-serif' }}>
              Transaksi Terbaru
            </h3>
            <Link href="/transactions" className="text-xs text-brand-600 hover:text-brand-700 font-medium">
              Lihat semua →
            </Link>
          </div>
          {transactions.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-surface-400">Belum ada transaksi.</div>
          ) : (
            <div className="divide-y divide-surface-50">
              {transactions.map(t => (
                <div key={t.id} className="flex items-center gap-4 px-5 py-3 hover:bg-surface-50 transition-colors">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    t.type === 'masuk' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    <svg className={`w-4 h-4 ${t.type === 'masuk' ? 'text-green-600' : 'text-red-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      {t.type === 'masuk'
                        ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                        : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                      }
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-800 truncate">{t.products?.name || '-'}</p>
                    <p className="text-xs text-surface-400">{formatDate(t.date)}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className={`text-sm font-bold ${t.type === 'masuk' ? 'text-green-600' : 'text-red-600'}`}>
                      {t.type === 'masuk' ? '+' : '-'}{t.quantity}
                    </span>
                    <p className="text-xs text-surface-400">unit</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-surface-100">
            <h3 className="font-bold text-surface-900 text-sm" style={{ fontFamily: 'Sora, sans-serif' }}>
              ⚠️ Stok Rendah
            </h3>
            <Link href="/products" className="text-xs text-brand-600 hover:text-brand-700 font-medium">
              Kelola →
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-sm text-surface-500 font-medium">Semua stok aman!</p>
              <p className="text-xs text-surface-400 mt-1">Tidak ada produk dengan stok rendah.</p>
            </div>
          ) : (
            <div className="divide-y divide-surface-50">
              {lowStockProducts.map(p => (
                <div key={p.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-800 truncate">{p.name}</p>
                    <p className="text-xs text-surface-400">{p.category}</p>
                  </div>
                  <span className={`badge ${p.stock_quantity === 0 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'} flex-shrink-0`}>
                    {p.stock_quantity} unit
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Category breakdown */}
      <div className="card p-5">
        <h3 className="font-bold text-surface-900 text-sm mb-4" style={{ fontFamily: 'Sora, sans-serif' }}>
          Ringkasan per Kategori
        </h3>
        {products.length === 0 ? (
          <p className="text-sm text-surface-400">Belum ada produk.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {Object.entries(
              products.reduce((acc, p) => {
                if (!acc[p.category]) acc[p.category] = { count: 0, stock: 0 }
                acc[p.category].count += 1
                acc[p.category].stock += p.stock_quantity
                return acc
              }, {})
            ).map(([cat, data]) => (
              <div key={cat} className="bg-surface-50 rounded-xl p-3 text-center border border-surface-100">
                <p className="text-xs font-semibold text-surface-500 truncate">{cat}</p>
                <p className="text-lg font-bold text-surface-900 mt-1">{data.count}</p>
                <p className="text-xs text-surface-400">{data.stock} unit</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

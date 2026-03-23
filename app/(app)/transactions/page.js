'use client'

import { useEffect, useState, useMemo } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth-context'
import { useToast } from '@/components/Toast'
import { formatDate, formatRupiah } from '@/utils/helpers'
import TransactionFormModal from '@/components/TransactionFormModal'
import LoadingSpinner from '@/components/LoadingSpinner'

export default function TransactionsPage() {
  const { isAdmin } = useAuth()
  const { addToast } = useToast()

  const [transactions, setTransactions] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [formLoading, setFormLoading] = useState(false)

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')

  const fetchData = async () => {
    setLoading(true)
    const [{ data: txns, error: e1 }, { data: prods, error: e2 }] = await Promise.all([
      supabase
        .from('transactions')
        .select('*, products(name, category, unit_price)')
        .order('date', { ascending: false }),
      supabase.from('products').select('*').order('name'),
    ])
    if (e1) addToast('Gagal memuat transaksi: ' + e1.message, 'error')
    if (e2) addToast('Gagal memuat produk: ' + e2.message, 'error')
    setTransactions(txns || [])
    setProducts(prods || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      const matchSearch = search
        ? t.products?.name?.toLowerCase().includes(search.toLowerCase())
        : true
      const matchType = typeFilter !== 'all' ? t.type === typeFilter : true
      return matchSearch && matchType
    })
  }, [transactions, search, typeFilter])

  const handleAddTransaction = async (formData) => {
    setFormLoading(true)
    // Validasi stok jika keluar
    if (formData.type === 'keluar') {
      const prod = products.find(p => p.id === formData.product_id)
      if (!prod) { addToast('Produk tidak ditemukan.', 'error'); setFormLoading(false); return }
      if (prod.stock_quantity < formData.quantity) {
        addToast(`Stok tidak cukup! Stok tersedia: ${prod.stock_quantity} unit`, 'error')
        setFormLoading(false)
        return
      }
    }

    const { error } = await supabase.from('transactions').insert([{
      product_id: formData.product_id,
      type: formData.type,
      quantity: formData.quantity,
      notes: formData.notes || null,
    }])

    setFormLoading(false)
    if (error) {
      addToast('Gagal menyimpan transaksi: ' + error.message, 'error')
      return
    }
    addToast(`Stok ${formData.type === 'masuk' ? 'masuk' : 'keluar'} berhasil dicatat!`, 'success')
    setFormOpen(false)
    fetchData()
  }

  // Summary stats
  const totalMasuk = filtered.filter(t => t.type === 'masuk').reduce((s, t) => s + t.quantity, 0)
  const totalKeluar = filtered.filter(t => t.type === 'keluar').reduce((s, t) => s + t.quantity, 0)

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-surface-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-surface-400">Total Transaksi</p>
            <p className="text-xl font-bold text-surface-900">{filtered.length}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-surface-400">Stok Masuk</p>
            <p className="text-xl font-bold text-green-600">+{totalMasuk.toLocaleString('id-ID')}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-surface-400">Stok Keluar</p>
            <p className="text-xl font-bold text-red-500">-{totalKeluar.toLocaleString('id-ID')}</p>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama produk..."
            className="input-field pl-9"
          />
        </div>

        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          className="input-field sm:w-40"
        >
          <option value="all">Semua Tipe</option>
          <option value="masuk">Stok Masuk</option>
          <option value="keluar">Stok Keluar</option>
        </select>

        {isAdmin && (
          <button onClick={() => setFormOpen(true)} className="btn-primary">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="hidden sm:inline">Catat Transaksi</span>
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner text="Memuat transaksi..." />
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-14 h-14 bg-surface-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </div>
            <p className="text-sm font-medium text-surface-700">Belum ada transaksi</p>
            <p className="text-xs text-surface-400 mt-1">
              {isAdmin ? 'Klik "Catat Transaksi" untuk mulai.' : 'Transaksi akan muncul di sini.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surface-50 border-b border-surface-100">
                <tr>
                  <th className="table-header">Produk</th>
                  <th className="table-header">Kategori</th>
                  <th className="table-header text-center">Tipe</th>
                  <th className="table-header text-center">Jumlah</th>
                  <th className="table-header text-right">Nilai Transaksi</th>
                  <th className="table-header">Catatan</th>
                  <th className="table-header">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-50">
                {filtered.map(t => (
                  <tr key={t.id} className="hover:bg-surface-50 transition-colors">
                    <td className="table-cell font-medium text-surface-800">
                      {t.products?.name || <span className="text-surface-400 italic">Produk dihapus</span>}
                    </td>
                    <td className="table-cell">
                      {t.products?.category
                        ? <span className="badge bg-surface-100 text-surface-600">{t.products.category}</span>
                        : <span className="text-surface-300">-</span>}
                    </td>
                    <td className="table-cell text-center">
                      <span className={`badge ${t.type === 'masuk' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {t.type === 'masuk' ? '↑ Masuk' : '↓ Keluar'}
                      </span>
                    </td>
                    <td className="table-cell text-center">
                      <span className={`font-bold font-mono ${t.type === 'masuk' ? 'text-green-600' : 'text-red-600'}`}>
                        {t.type === 'masuk' ? '+' : '-'}{t.quantity}
                      </span>
                    </td>
                    <td className="table-cell text-right font-mono text-xs text-surface-600">
                      {t.products?.unit_price
                        ? formatRupiah(t.quantity * t.products.unit_price)
                        : '-'}
                    </td>
                    <td className="table-cell text-surface-400 text-xs max-w-[120px] truncate">
                      {t.notes || <span className="text-surface-300">-</span>}
                    </td>
                    <td className="table-cell text-xs text-surface-400 whitespace-nowrap">
                      {formatDate(t.date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TransactionFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleAddTransaction}
        products={products}
        loading={formLoading}
      />
    </div>
  )
}

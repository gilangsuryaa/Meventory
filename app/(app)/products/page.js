'use client'

import { useEffect, useState, useMemo } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth-context'
import { useToast } from '@/components/Toast'
import { formatRupiah, formatDate, filterProducts, getUniqueCategories, exportToCSV, isLowStock } from '@/utils/helpers'
import ProductFormModal from '@/components/ProductFormModal'
import ConfirmModal from '@/components/ConfirmModal'
import LoadingSpinner from '@/components/LoadingSpinner'

export default function ProductsPage() {
  const { isAdmin } = useAuth()
  const { addToast } = useToast()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [formLoading, setFormLoading] = useState(false)

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortField, setSortField] = useState('created_at')
  const [sortAsc, setSortAsc] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const fetchProducts = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) addToast('Gagal memuat produk: ' + error.message, 'error')
    else setProducts(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchProducts() }, [])

  const categories = useMemo(() => getUniqueCategories(products), [products])

  const filtered = useMemo(() => {
    const f = filterProducts(products, search, categoryFilter)
    return [...f].sort((a, b) => {
      let va = a[sortField], vb = b[sortField]
      if (typeof va === 'string') va = va.toLowerCase()
      if (typeof vb === 'string') vb = vb.toLowerCase()
      if (va < vb) return sortAsc ? -1 : 1
      if (va > vb) return sortAsc ? 1 : -1
      return 0
    })
  }, [products, search, categoryFilter, sortField, sortAsc])

  const handleSort = (field) => {
    if (sortField === field) setSortAsc(v => !v)
    else { setSortField(field); setSortAsc(true) }
  }

  const handleAdd = async (formData) => {
    setFormLoading(true)
    const { error } = await supabase.from('products').insert([formData])
    setFormLoading(false)
    if (error) { addToast('Gagal menambah produk: ' + error.message, 'error'); return }
    addToast('Produk berhasil ditambahkan!', 'success')
    setFormOpen(false)
    fetchProducts()
  }

  const handleEdit = async (formData) => {
    setFormLoading(true)
    const { error } = await supabase.from('products').update(formData).eq('id', editProduct.id)
    setFormLoading(false)
    if (error) { addToast('Gagal mengubah produk: ' + error.message, 'error'); return }
    addToast('Produk berhasil diperbarui!', 'success')
    setEditProduct(null)
    fetchProducts()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    const { error } = await supabase.from('products').delete().eq('id', deleteTarget.id)
    setDeleteLoading(false)
    if (error) { addToast('Gagal menghapus produk: ' + error.message, 'error'); return }
    addToast('Produk berhasil dihapus.', 'success')
    setDeleteTarget(null)
    fetchProducts()
  }

  const SortIcon = ({ field }) => (
    <span className={`ml-1 text-xs ${sortField === field ? 'text-brand-500' : 'text-surface-300'}`}>
      {sortField === field ? (sortAsc ? '▲' : '▼') : '⇅'}
    </span>
  )

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Toolbar */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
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
              placeholder="Cari nama atau kategori..."
              className="input-field pl-9"
            />
          </div>

          {/* Category filter */}
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="input-field sm:w-44"
          >
            <option value="all">Semua Kategori</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={() => exportToCSV(filtered)}
              className="btn-secondary"
              title="Export CSV"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            {isAdmin && (
              <button onClick={() => { setEditProduct(null); setFormOpen(true) }} className="btn-primary">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="hidden sm:inline">Tambah Produk</span>
              </button>
            )}
          </div>
        </div>

        {/* Active filters */}
        {(search || categoryFilter !== 'all') && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-surface-100">
            <span className="text-xs text-surface-400">Filter aktif:</span>
            {search && (
              <span className="badge bg-brand-100 text-brand-700">
                "{search}"
                <button onClick={() => setSearch('')} className="ml-1 hover:text-brand-900">×</button>
              </span>
            )}
            {categoryFilter !== 'all' && (
              <span className="badge bg-surface-100 text-surface-700">
                {categoryFilter}
                <button onClick={() => setCategoryFilter('all')} className="ml-1 hover:text-surface-900">×</button>
              </span>
            )}
            <span className="text-xs text-surface-400 ml-auto">{filtered.length} hasil</span>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner text="Memuat produk..." />
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-14 h-14 bg-surface-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <p className="text-sm font-medium text-surface-700">Tidak ada produk ditemukan</p>
            <p className="text-xs text-surface-400 mt-1">Coba ubah filter atau tambah produk baru.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surface-50 border-b border-surface-100">
                <tr>
                  <th className="table-header cursor-pointer select-none" onClick={() => handleSort('name')}>
                    Nama Produk <SortIcon field="name" />
                  </th>
                  <th className="table-header cursor-pointer select-none" onClick={() => handleSort('category')}>
                    Kategori <SortIcon field="category" />
                  </th>
                  <th className="table-header cursor-pointer select-none text-center" onClick={() => handleSort('stock_quantity')}>
                    Stok <SortIcon field="stock_quantity" />
                  </th>
                  <th className="table-header cursor-pointer select-none text-right" onClick={() => handleSort('unit_price')}>
                    Harga Satuan <SortIcon field="unit_price" />
                  </th>
                  <th className="table-header text-right">Total Nilai</th>
                  <th className="table-header">Supplier</th>
                  <th className="table-header">Tgl Dibuat</th>
                  {isAdmin && <th className="table-header text-center">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-50">
                {filtered.map(product => {
                  const low = isLowStock(product.stock_quantity)
                  return (
                    <tr
                      key={product.id}
                      className={`hover:bg-surface-50 transition-colors ${low ? 'bg-red-50/60' : ''}`}
                    >
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          {low && (
                            <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0 animate-pulse" title="Stok rendah!" />
                          )}
                          <span className={`font-medium ${low ? 'text-red-700' : 'text-surface-800'}`}>
                            {product.name}
                          </span>
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className="badge bg-surface-100 text-surface-600">{product.category}</span>
                      </td>
                      <td className="table-cell text-center">
                        <span className={`badge ${
                          product.stock_quantity === 0
                            ? 'bg-red-100 text-red-700'
                            : low
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-green-100 text-green-700'
                        }`}>
                          {product.stock_quantity}
                        </span>
                      </td>
                      <td className="table-cell text-right font-mono text-xs">
                        {formatRupiah(product.unit_price)}
                      </td>
                      <td className="table-cell text-right font-mono text-xs font-semibold text-surface-800">
                        {formatRupiah(product.stock_quantity * product.unit_price)}
                      </td>
                      <td className="table-cell text-surface-500">
                        {product.supplier_id || <span className="text-surface-300">-</span>}
                      </td>
                      <td className="table-cell text-surface-400 text-xs whitespace-nowrap">
                        {formatDate(product.created_at)}
                      </td>
                      {isAdmin && (
                        <td className="table-cell">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => { setEditProduct(product); setFormOpen(true) }}
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-surface-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                              title="Edit"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => setDeleteTarget(product)}
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-surface-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                              title="Hapus"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer summary */}
        {!loading && filtered.length > 0 && (
          <div className="px-5 py-3 bg-surface-50 border-t border-surface-100 flex flex-wrap gap-4 text-xs text-surface-500">
            <span>{filtered.length} produk</span>
            <span>Total stok: <strong className="text-surface-700">{filtered.reduce((s, p) => s + p.stock_quantity, 0).toLocaleString('id-ID')}</strong> unit</span>
            <span>Nilai: <strong className="text-surface-700">{formatRupiah(filtered.reduce((s, p) => s + p.stock_quantity * p.unit_price, 0))}</strong></span>
          </div>
        )}
      </div>

      {/* Modals */}
      <ProductFormModal
        isOpen={formOpen}
        onClose={() => { setFormOpen(false); setEditProduct(null) }}
        onSubmit={editProduct ? handleEdit : handleAdd}
        product={editProduct}
        loading={formLoading}
      />
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Produk?"
        message={`Produk "${deleteTarget?.name}" akan dihapus permanen beserta seluruh transaksinya.`}
        loading={deleteLoading}
      />
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'

const INITIAL = {
  name: '', category: '', stock_quantity: '', unit_price: '', supplier_id: ''
}

export default function ProductFormModal({ isOpen, onClose, onSubmit, product, loading }) {
  const [form, setForm] = useState(INITIAL)
  const isEdit = !!product

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        category: product.category || '',
        stock_quantity: product.stock_quantity ?? '',
        unit_price: product.unit_price ?? '',
        supplier_id: product.supplier_id || '',
      })
    } else {
      setForm(INITIAL)
    }
  }, [product, isOpen])

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      ...form,
      stock_quantity: parseInt(form.stock_quantity, 10),
      unit_price: parseFloat(form.unit_price),
    })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-surface-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-slide-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-100">
          <h2 className="text-base font-bold text-surface-900" style={{ fontFamily: 'Sora, sans-serif' }}>
            {isEdit ? 'Edit Produk' : 'Tambah Produk Baru'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-surface-400 hover:bg-surface-100 hover:text-surface-600 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="label">Nama Produk *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="input-field"
              placeholder="Contoh: Laptop ASUS VivoBook"
            />
          </div>

          <div>
            <label className="label">Kategori *</label>
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="input-field"
              placeholder="Contoh: Elektronik"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Stok Awal *</label>
              <input
                name="stock_quantity"
                type="number"
                min="0"
                value={form.stock_quantity}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="0"
              />
            </div>
            <div>
              <label className="label">Harga Satuan (Rp) *</label>
              <input
                name="unit_price"
                type="number"
                min="0"
                step="0.01"
                value={form.unit_price}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <label className="label">ID Supplier</label>
            <input
              name="supplier_id"
              value={form.supplier_id}
              onChange={handleChange}
              className="input-field"
              placeholder="Contoh: SUP-001"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
              disabled={loading}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn-primary flex-1 justify-center"
              disabled={loading}
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  Menyimpan...
                </>
              ) : (
                isEdit ? 'Simpan Perubahan' : 'Tambah Produk'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

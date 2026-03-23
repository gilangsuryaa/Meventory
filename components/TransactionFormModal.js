'use client'

import { useState, useEffect } from 'react'

export default function TransactionFormModal({ isOpen, onClose, onSubmit, products, loading }) {
  const [form, setForm] = useState({ product_id: '', type: 'masuk', quantity: '', notes: '' })

  useEffect(() => {
    if (isOpen) setForm({ product_id: '', type: 'masuk', quantity: '', notes: '' })
  }, [isOpen])

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ ...form, quantity: parseInt(form.quantity, 10) })
  }

  const selectedProduct = products.find(p => p.id === form.product_id)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-surface-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-100">
          <h2 className="text-base font-bold text-surface-900" style={{ fontFamily: 'Sora, sans-serif' }}>
            Catat Transaksi Stok
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-surface-400 hover:bg-surface-100 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="label">Pilih Produk *</label>
            <select
              name="product_id"
              value={form.product_id}
              onChange={handleChange}
              required
              className="input-field"
            >
              <option value="">-- Pilih produk --</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} (Stok: {p.stock_quantity})
                </option>
              ))}
            </select>
          </div>

          {selectedProduct && (
            <div className="bg-surface-50 rounded-lg p-3 text-sm">
              <p className="text-surface-500">Stok saat ini:&nbsp;
                <span className={`font-semibold ${selectedProduct.stock_quantity < 5 ? 'text-red-600' : 'text-green-600'}`}>
                  {selectedProduct.stock_quantity} unit
                </span>
              </p>
            </div>
          )}

          <div>
            <label className="label">Jenis Transaksi *</label>
            <div className="grid grid-cols-2 gap-2">
              {['masuk', 'keluar'].map(t => (
                <label
                  key={t}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border-2 cursor-pointer transition-all text-sm font-medium ${
                    form.type === t
                      ? t === 'masuk'
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-red-500 bg-red-50 text-red-700'
                      : 'border-surface-200 text-surface-500 hover:border-surface-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="type"
                    value={t}
                    checked={form.type === t}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  {t === 'masuk' ? '↑ Stok Masuk' : '↓ Stok Keluar'}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Jumlah *</label>
            <input
              name="quantity"
              type="number"
              min="1"
              value={form.quantity}
              onChange={handleChange}
              required
              className="input-field"
              placeholder="Jumlah unit"
            />
          </div>

          <div>
            <label className="label">Catatan</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={2}
              className="input-field resize-none"
              placeholder="Opsional..."
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1" disabled={loading}>
              Batal
            </button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={loading}>
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  Menyimpan...
                </>
              ) : 'Simpan Transaksi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

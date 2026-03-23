// Format currency ke Rupiah
export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Format tanggal ke format Indonesia
export function formatDate(dateString) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString))
}

// Export data produk ke CSV
export function exportToCSV(products) {
  const headers = ['Nama Produk', 'Kategori', 'Stok', 'Harga Satuan', 'Total Nilai', 'Supplier', 'Tanggal Dibuat']
  
  const rows = products.map(p => [
    `"${p.name}"`,
    `"${p.category}"`,
    p.stock_quantity,
    p.unit_price,
    p.stock_quantity * p.unit_price,
    `"${p.supplier_id || '-'}"`,
    `"${formatDate(p.created_at)}"`,
  ])

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.href = url
  link.download = `meventory_products_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

// Filter produk berdasarkan search query dan kategori
export function filterProducts(products, search, category) {
  return products.filter(p => {
    const matchSearch = search
      ? p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase())
      : true
    
    const matchCategory = category && category !== 'all'
      ? p.category.toLowerCase() === category.toLowerCase()
      : true

    return matchSearch && matchCategory
  })
}

// Ambil semua kategori unik dari daftar produk
export function getUniqueCategories(products) {
  const cats = [...new Set(products.map(p => p.category))]
  return cats.sort()
}

// Cek apakah stok rendah
export function isLowStock(quantity, threshold = 5) {
  return quantity < threshold
}

// Hitung statistik dashboard
export function calcDashboardStats(products) {
  const totalProducts = products.length
  const totalStock = products.reduce((sum, p) => sum + p.stock_quantity, 0)
  const totalValue = products.reduce((sum, p) => sum + (p.stock_quantity * p.unit_price), 0)
  const lowStockCount = products.filter(p => isLowStock(p.stock_quantity)).length

  return { totalProducts, totalStock, totalValue, lowStockCount }
}

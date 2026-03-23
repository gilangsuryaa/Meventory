# Meventory 📦

Aplikasi manajemen stok barang modern dibangun dengan Next.js, Supabase, dan Tailwind CSS.

---

## 🚀 Cara Menjalankan Project

### 1. Prerequisites
- Node.js 18+ (download di https://nodejs.org)
- Akun Supabase (gratis di https://supabase.com)

---

### 2. Setup Supabase

#### A. Buat Project Supabase
1. Buka https://app.supabase.com
2. Klik **"New project"**
3. Isi nama project, password database, pilih region terdekat
4. Tunggu hingga project selesai dibuat (~2 menit)

#### B. Jalankan SQL Schema
1. Di Supabase dashboard, klik **"SQL Editor"** di sidebar kiri
2. Klik **"New query"**
3. Copy-paste seluruh isi file `database/schema.sql`
4. Klik **"Run"** (Ctrl+Enter)
5. Pastikan tidak ada error

#### C. Ambil API Keys
1. Di Supabase dashboard, klik **"Project Settings"** (ikon gear)
2. Pilih **"API"**
3. Copy:
   - **Project URL** → `https://xxxx.supabase.co`
   - **anon public** key → string panjang di bawah "Project API keys"

---

### 3. Setup Project Lokal

```bash
# Clone atau ekstrak project
cd meventory

# Install dependencies
npm install

# Buat file environment
cp .env.local.example .env.local
```

Edit file `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

---

### 4. Setup User & Role

#### Buat User di Supabase
1. Buka **Authentication → Users** di Supabase dashboard
2. Klik **"Add user"** → **"Create new user"**
3. Isi email & password

#### Set Role Admin
1. Pilih user yang ingin dijadikan admin
2. Klik nama user → **"Edit"**
3. Di bagian **"User Metadata"**, isi:
```json
{
  "role": "admin"
}
```
4. Klik **Save**

User tanpa metadata `role: admin` akan menjadi **viewer** (hanya bisa melihat).

---

### 5. Jalankan Development Server

```bash
npm run dev
```

Buka http://localhost:3000 → Akan redirect ke `/dashboard`.

Jika belum login, otomatis redirect ke `/login`.

---

## 📁 Struktur Project

```
meventory/
├── app/
│   ├── layout.js           # Root layout (AuthProvider, ToastProvider)
│   ├── page.js             # Redirect ke /dashboard
│   ├── login/
│   │   └── page.js         # Halaman login
│   └── (app)/
│       ├── layout.js       # Protected layout (cek auth, render Sidebar+Navbar)
│       ├── dashboard/
│       │   └── page.js     # Dashboard dengan statistik
│       ├── products/
│       │   └── page.js     # CRUD produk + search/filter + export CSV
│       └── transactions/
│           └── page.js     # Daftar transaksi + form tambah
│
├── components/
│   ├── Sidebar.js          # Navigasi sidebar
│   ├── Navbar.js           # Top bar dengan judul halaman
│   ├── StatCard.js         # Card statistik dashboard
│   ├── ProductFormModal.js # Modal form tambah/edit produk
│   ├── TransactionFormModal.js # Modal form transaksi stok
│   ├── ConfirmModal.js     # Modal konfirmasi hapus
│   ├── LoadingSpinner.js   # Komponen loading
│   └── Toast.js            # Notifikasi toast (Context + Provider)
│
├── lib/
│   ├── supabase.js         # Supabase client instance
│   └── auth-context.js     # Auth context (user, isAdmin, signIn, signOut)
│
├── utils/
│   └── helpers.js          # Fungsi utilitas (format, filter, export CSV)
│
├── styles/
│   └── globals.css         # Global CSS + Tailwind + custom components
│
├── database/
│   └── schema.sql          # SQL schema + sample data untuk Supabase
│
├── .env.local.example      # Template environment variables
├── next.config.js
├── tailwind.config.js
└── package.json
```

---

## ✨ Fitur

| Fitur | Deskripsi |
|-------|-----------|
| 🔐 Authentication | Login/Logout via Supabase Auth |
| 👥 Role-based | Admin (CRUD) vs Viewer (read-only) |
| 📊 Dashboard | Total produk, stok, nilai aset, alert stok rendah |
| 📦 Manajemen Produk | Tambah, edit, hapus produk |
| 🔄 Transaksi Stok | Catat stok masuk/keluar, update otomatis via DB trigger |
| 🔴 Indikator Stok | Baris merah jika stok < 5 unit |
| 🔍 Search & Filter | Cari nama/kategori, filter per kategori/tipe |
| 📥 Export CSV | Export data produk ke file CSV |
| 🍞 Toast Notifikasi | Feedback sukses/error/warning |
| ⚡ Loading States | Spinner di setiap operasi async |

---

## 🔧 Build Production

```bash
npm run build
npm start
```

---

## 📝 Catatan

- **Trigger otomatis**: Update stok dihandle oleh PostgreSQL trigger di Supabase, bukan di application layer
- **RLS aktif**: Row Level Security memastikan data aman sesuai role
- **Stok rendah**: Threshold default 5 unit, bisa diubah di `utils/helpers.js` → fungsi `isLowStock`

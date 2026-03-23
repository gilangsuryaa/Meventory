import '@/styles/globals.css'
import { AuthProvider } from '@/lib/auth-context'
import { ToastProvider } from '@/components/Toast'

export const metadata = {
  title: 'Meventory - Manajemen Stok',
  description: 'Aplikasi manajemen stok barang modern',
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  )
}

import type { Metadata } from 'next'
import './globals.css'
import HeaderNav from './HeaderNav'

export const metadata: Metadata = {
  title: 'VentureJury — Investment Intelligence Platform',
  description: 'Institutional-grade startup evaluation powered by multi-agent AI analysis.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={{ background: '#111118' }}>
      <body style={{ background: '#111118', color: '#F5F2EC', minHeight: '100vh' }}>
        <HeaderNav />
        <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 32px' }}>
          {children}
        </main>
        <footer style={{ borderTop: '1px solid #1C1C26', marginTop: '80px', padding: '24px 32px', textAlign: 'center' }}>
          <p style={{ fontSize: '10px', color: '#333340', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            VentureJury — AI-Powered Investment Intelligence · Reports are for informational purposes only
          </p>
        </footer>
      </body>
    </html>
  )
}
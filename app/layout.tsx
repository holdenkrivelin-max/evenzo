import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import './globals.css'

const body = Space_Grotesk({ subsets: ['latin'], variable: '--font-body' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono-face' })

export const metadata: Metadata = {
  title: 'Evenzo — the neighborhood trading floor',
  description:
    'Trade items with your neighbors, live — across all of New York City (all 5 boroughs) and Long Island (started in Kips Bay). Every item carries its full tag and real trade percentages, with Beck & Becka reading the floor for you.',
  manifest: '/manifest.json',
  icons: { icon: [{ url: '/favicon-32.png', sizes: '32x32' }, { url: '/icon-192.png', sizes: '192x192' }], apple: '/apple-icon.png' },
  metadataBase: new URL(process.env.SITE_URL || 'https://evenzo.onrender.com'),
  openGraph: { title: 'Evenzo — the neighborhood trading floor', description: 'Trade — never sell.', images: ['/og.png'] },
  twitter: { card: 'summary_large_image', title: 'Evenzo — the neighborhood trading floor', description: 'Trade — never sell. 100% Trade-Only · $0 Cash.', images: ['/og.png'] },
  appleWebApp: { capable: true, title: 'Evenzo', statusBarStyle: 'black-translucent' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  colorScheme: 'dark',
  themeColor: '#0B1226',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${body.variable} ${mono.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  )
}

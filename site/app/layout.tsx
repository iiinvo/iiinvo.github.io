import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Mono, Instrument_Sans } from 'next/font/google'
import './globals.css'

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument',
  display: 'swap',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
})

const title = 'Mark Vincent Dinson | Software Developer and AI Specialist'
const description =
  'Portfolio of Mark Vincent Dinson: internal web systems on PHP and Oracle, and the data pipelines behind them, built for a semiconductor manufacturer.'

export const metadata: Metadata = {
  title,
  description,
  icons: { icon: '/icon.svg' },
  openGraph: {
    type: 'website',
    url: 'https://iiinvo.github.io/',
    title,
    description,
    images: ['https://iiinvo.github.io/images/case-automation.webp'],
  },
}

export const viewport: Viewport = { themeColor: '#f2ede3', colorScheme: 'light' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${instrumentSans.variable} ${plexMono.variable} bg-background`}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <noscript>
          <style>
            {'[data-reveal],[data-split-word],.path-line{opacity:1!important;transform:none!important}'}
          </style>
        </noscript>
        {children}
      </body>
    </html>
  )
}

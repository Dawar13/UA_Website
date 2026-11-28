import type { Metadata, Viewport } from 'next'
import { Archivo, IBM_Plex_Mono } from 'next/font/google'
import { Frame } from '@/components/Frame'
import { Nav } from '@/components/Nav'
import { Providers } from '@/components/Providers'
import { site } from '@/content/site'
import './globals.css'

const archivo = Archivo({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-archivo',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-plex-mono',
})

const SCRIPT = `(function(){var d=document.documentElement;d.setAttribute('data-js','');requestAnimationFrame(function(){setTimeout(function(){if(!d.hasAttribute('data-hydrated'))d.setAttribute('data-reveal-failsafe','')},3000)})})()`

export const metadata: Metadata = {
  title: site.meta.title,
  description: site.meta.description,
}

export const viewport: Viewport = {
  themeColor: '#07193f',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${archivo.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Flags JavaScript before first paint so enhanced layouts (pinned stages) can use the `js:` variant,
            and arms the reveal safety net (globals.css): 3s after the first frame, if the page has not
            hydrated, everything that would reveal on scroll is shown */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
        {/* Without JavaScript, everything that would reveal on scroll is simply shown */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}[data-js-only]{display:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <a href="#main" className="sr-only-focusable t-label">
          {site.a11y.skipLink}
        </a>
        <Providers>
          <Nav />
          <Frame />
          {children}
        </Providers>
      </body>
    </html>
  )
}

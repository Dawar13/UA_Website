import type { Metadata, Viewport } from 'next'
import { Archivo, IBM_Plex_Mono } from 'next/font/google'
import { Frame } from '@/components/Frame'
import { Nav } from '@/components/Nav'
import { Providers } from '@/components/Providers'
import images from '@/content/images.generated.json'
import { imageSet, mimeType } from '@/lib/images'
import { viewScript } from '@/lib/view'
import { site } from '@/content/site'
import './globals.css'

const archivo = Archivo({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-archivo',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-plex-mono',
})

// The Supplier view's first poster, preloaded at high priority only when that view
// is chosen before paint (lib/view.ts); its <img> is lazy so the OEM view never fetches it.
const supplierPoster = imageSet(site.supplier.hero.videos[0].poster)
const VIEW_SCRIPT = viewScript({ srcSet: supplierPoster.srcSet[supplierPoster.formats[0]], type: mimeType(supplierPoster.formats[0]) })

const SCRIPT = `(function(){var d=document.documentElement;d.setAttribute('data-js','');${VIEW_SCRIPT}requestAnimationFrame(function(){setTimeout(function(){if(!d.hasAttribute('data-hydrated'))d.setAttribute('data-reveal-failsafe','')},3000)})})()`

/**
 * Absolute base for the link-preview URLs, which crawlers need in full: `SITE_URL`
 * when set (the custom domain, once there is one), else the production URL Vercel
 * exposes during its build, else the local preview server.
 */
const SITE_URL =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3200')

const share = site.meta.share
const shareImage = {
  url: images.share.src,
  width: images.share.width,
  height: images.share.height,
  type: images.share.type,
  alt: share.imageAlt,
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: site.meta.title,
  description: site.meta.description,
  openGraph: {
    type: 'website',
    url: '/',
    siteName: share.siteName,
    title: share.title,
    description: share.description,
    locale: 'en_GB',
    images: [shareImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: share.title,
    description: share.description,
    images: [shareImage],
  },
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

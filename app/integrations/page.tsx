import type { Metadata } from 'next'
import { Footer } from '@/components/Footer'
import { PageBody } from '@/components/integrations/page/PageBody'
import { PageTop } from '@/components/integrations/page/PageTop'
import images from '@/content/images.generated.json'
import { site } from '@/content/site'

const page = site.integrationsPage

/**
 * A page's openGraph and twitter objects replace the layout's whole objects,
 * so the link-preview image is stated again, from the same data as
 * app/layout.tsx. The URLs resolve against the layout's metadataBase.
 */
const shareImage = {
  url: images.share.src,
  width: images.share.width,
  height: images.share.height,
  type: images.share.type,
  alt: site.meta.share.imageAlt,
}

export const metadata: Metadata = {
  title: page.meta.title,
  description: page.meta.description,
  alternates: { canonical: page.path },
  openGraph: {
    type: 'website',
    url: page.path,
    siteName: site.meta.share.siteName,
    title: page.meta.title,
    description: page.meta.description,
    locale: 'en_GB',
    images: [shareImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: page.meta.title,
    description: page.meta.description,
    images: [shareImage],
  },
}

/**
 * /integrations: the detail page opened from the home section's "Read how it
 * works" link (INTEGRATIONS_SECTION.md 4). Same frame, navigation and footer
 * as the home page (the nav and frame come from app/layout.tsx). There is no
 * hero, so the page starts on the nav line.
 */
export default function IntegrationsPage() {
  return (
    <>
      <main id="main" className="pt-[var(--nav-h)]">
        <PageTop />
        <PageBody />
      </main>
      <Footer />
    </>
  )
}

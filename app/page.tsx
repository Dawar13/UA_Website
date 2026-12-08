import { Deployment } from '@/components/Deployment'
import { EngineSection } from '@/components/engine/EngineSection'
import { Footer } from '@/components/Footer'
import { Hero } from '@/components/hero/Hero'
import { HowItWorks } from '@/components/HowItWorks'
import { IntegrationsSection } from '@/components/integrations/IntegrationsSection'
import { LayersSection } from '@/components/layers/LayersSection'
import { Platform } from '@/components/Platform'
import { RoiSection } from '@/components/roi/RoiSection'
import { PlantArchitecture } from '@/components/supplier/PlantArchitecture'
import { Products } from '@/components/supplier/Products'
import { SupplierFlow } from '@/components/supplier/SupplierFlow'
import { SupplierWhatWeDo } from '@/components/supplier/SupplierWhatWeDo'
import { ViewPanel } from '@/components/view/ViewPanel'
import { ViewProvider } from '@/components/view/ViewProvider'
import { ViewToggle } from '@/components/view/ViewToggle'
import { VisionSection } from '@/components/vision/VisionSection'
import { WhatWeDo } from '@/components/WhatWeDo'
import { site } from '@/content/site'

/**
 * The home page in two views (founder, supplier round; lib/view.ts): the OEM
 * view, the default, and the Supplier view. Both are server-rendered and CSS
 * shows the one chosen before paint; only that one is hydrated. The toggle
 * sits over the top-right of the hero, outside both, so it stays put while the
 * page fades from one view to the other. The footer is the same in both.
 */
export default function Home() {
  return (
    <ViewProvider>
      <main id="main" className="relative">
        <ViewPanel view="oem">
          <Hero />
          <WhatWeDo />
          <LayersSection />
          <HowItWorks />
          <EngineSection />
          <VisionSection />
          <Deployment />
          <RoiSection view="oem" />
          <IntegrationsSection />
          <Platform />
        </ViewPanel>
        <ViewPanel view="supplier">
          <Hero content={site.supplier.hero} id={site.supplier.hero.id} />
          <SupplierWhatWeDo />
          <PlantArchitecture />
          <Products />
          <SupplierFlow />
          <RoiSection view="supplier" />
          <IntegrationsSection view="supplier" />
        </ViewPanel>
        {/* Top-right of the hero: on the content edge, one gutter below the nav */}
        <ViewToggle className="absolute right-(--content-x) top-[calc(var(--nav-h)+var(--gutter))] z-10" />
      </main>
      <Footer />
    </ViewProvider>
  )
}

import { Deployment } from '@/components/Deployment'
import { EngineSection } from '@/components/engine/EngineSection'
import { Footer } from '@/components/Footer'
import { Hero } from '@/components/hero/Hero'
import { HowItWorks } from '@/components/HowItWorks'
import { IntegrationsSection } from '@/components/integrations/IntegrationsSection'
import { LayersSection } from '@/components/layers/LayersSection'
import { Platform } from '@/components/Platform'
import { VisionSection } from '@/components/vision/VisionSection'
import { WhatWeDo } from '@/components/WhatWeDo'

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <WhatWeDo />
        <LayersSection />
        <HowItWorks />
        <EngineSection />
        <VisionSection />
        <Deployment />
        <IntegrationsSection />
        <Platform />
      </main>
      <Footer />
    </>
  )
}

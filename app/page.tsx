import { Navbar } from '@/components/navbar'
import { Hero } from '@/components/hero'
import { ProductGrid } from '@/components/product-grid'
import { EventsSection } from '@/components/events-section'
import { Footer } from '@/components/footer'

export const dynamic = 'force-dynamic'

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <ProductGrid />
        <EventsSection />
      </main>
      <Footer />
    </>
  )
}

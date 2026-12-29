import { AboutSection } from '@/components/portfolio/about-section'
import { ContactSection } from '@/components/portfolio/contact-section'
import { Footer } from '@/components/portfolio/footer'
import { Hero } from '@/components/portfolio/hero'
import { SampleCodeSection } from '@/components/portfolio/sample-code-section'
import { SiteNav } from '@/components/portfolio/site-nav'
import { SystemsSection } from '@/components/portfolio/systems-section'
import { WorkSection } from '@/components/portfolio/work-section'

export default function Page() {
  return (
    <div id="top" className="relative min-h-dvh overflow-x-clip bg-background">
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-background"
      >
        Skip to projects
      </a>

      <SiteNav />

      <main>
        <Hero />
        <WorkSection />
        <SystemsSection />
        <SampleCodeSection />
        <AboutSection />
        <ContactSection />
      </main>

      <Footer />
    </div>
  )
}

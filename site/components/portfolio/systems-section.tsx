import { ArrowUpRight, Cog, Factory, LayoutTemplate, UserCheck, Workflow } from 'lucide-react'
import { otherSystems } from '@/lib/portfolio-data'
import { Reveal, SplitText } from './scroll-motion'
import { SectionLabel } from './section-label'

const icons: Record<(typeof otherSystems)[number]['id'], typeof Cog> = {
  dataprocess: Workflow,
  ems: Cog,
  ifps: Factory,
  apms: UserCheck,
  'site-builder': LayoutTemplate,
}

export function SystemsSection() {
  return (
    <section id="more" className="relative bg-foreground text-stage-foreground">
      <div
        aria-hidden="true"
        className="stage-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
      />

      <div className="relative mx-auto grid max-w-[1400px] grid-cols-1 gap-12 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-32">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionLabel inverted>Also built</SectionLabel>
            <SplitText
              className="mt-5 text-4xl font-semibold leading-[0.98] tracking-[-0.045em] text-stage-foreground sm:text-5xl lg:text-6xl"
              segments={[{ text: 'More' }, { text: 'systems', className: 'text-accent' }]}
            />
          </div>
        </div>

        <ul className="lg:col-span-8">
          {otherSystems.map((system) => {
            const Icon = icons[system.id]

            return (
              <li key={system.id} className="group border-t border-stage-line last:border-b">
                <Reveal className="relative flex items-start justify-between gap-6 py-7 lg:py-8">
                  <div>
                    <h3 className="text-2xl font-medium tracking-[-0.025em] sm:text-[1.75rem]">
                      <a
                        href={system.url}
                        className="inline-flex items-center gap-2 rounded-md after:absolute after:inset-0 after:content-['']"
                      >
                        {system.title}
                        <ArrowUpRight
                          className="h-5 w-5 shrink-0 text-stage-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    </h3>
                    <p className="mt-1.5 text-sm text-accent">{system.role}</p>
                    <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-stage-foreground/70">
                      {system.description}
                    </p>
                    <ul className="mt-4 flex flex-wrap gap-2" aria-label="Stack">
                      {system.stack.map((item) => (
                        <li
                          key={item}
                          className="rounded-lg border border-stage-line px-2.5 py-1 font-mono text-[11px] text-stage-foreground/75"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-stage-line text-stage-foreground/70 transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground"
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.7} />
                  </span>
                </Reveal>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

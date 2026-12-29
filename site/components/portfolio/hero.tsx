import { ArrowDownRight, FileText, Mail, MapPin } from 'lucide-react'
import { profile } from '@/lib/portfolio-data'
import { Parallax, SplitText } from './scroll-motion'
import { SystemStage } from './system-stage'

const secondaryButton =
  'inline-flex h-12 items-center gap-2.5 rounded-xl border border-border bg-card/60 px-4 text-sm font-medium text-foreground transition-colors duration-300 hover:border-foreground/30 hover:bg-card'

/** On large screens the hero stays put while scrolling steps through the skills model. */
export function Hero() {
  return (
    <section data-pin className="hero-pin relative">
      <div className="hero-pinned relative overflow-hidden pb-14 pt-28">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <Parallax
            speed={0.12}
            ariaHidden
            className="hero-grid absolute -inset-y-40 inset-x-0 [mask-image:linear-gradient(to_bottom,black_0%,transparent_72%)]"
          />
        </div>

        <div className="relative mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-12 xl:gap-10">
          <div className="min-w-0 lg:col-span-5">
            <p className="reveal flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-accent" />
              {profile.role}
            </p>

            <SplitText
              as="h1"
              delay={80}
              className="mt-5 text-[3.7rem] font-semibold leading-[0.92] tracking-[-0.055em] text-foreground sm:text-[5.25rem] lg:text-[4.4rem] xl:text-[5.4rem]"
              segments={[
                { text: 'Mark', break: true },
                { text: 'Vincent', break: true },
                { text: 'Dinson', className: 'text-primary' },
              ]}
            />

            <p
              className="reveal mt-6 max-w-[31rem] text-[1.05rem] leading-[1.6] text-muted-foreground"
              style={{ animationDelay: '160ms' }}
            >
              I build internal web systems and the data pipelines underneath them. My work replaces
              spreadsheets and email threads with applications that record who did what, who approved
              it, and when.
            </p>

            <div
              className="reveal mt-7 flex flex-wrap items-center gap-2 sm:gap-3"
              style={{ animationDelay: '240ms' }}
            >
              <a
                href="#work"
                className="group inline-flex h-12 items-center gap-3 rounded-xl bg-foreground pl-5 pr-2 text-sm font-medium text-background transition-colors duration-300 hover:bg-primary"
              >
                View projects
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-background/10 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                >
                  <ArrowDownRight className="h-4 w-4" />
                </span>
              </a>
              <a href={profile.resume} className={secondaryButton}>
                <FileText className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Resume (PDF)
              </a>
              <a href={`mailto:${profile.email}`} className={secondaryButton}>
                <Mail className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                Email me
              </a>
            </div>

            <p
              className="reveal mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground"
              style={{ animationDelay: '320ms' }}
            >
              <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {profile.location}
            </p>
          </div>

          <div className="reveal min-w-0 lg:col-span-7" style={{ animationDelay: '180ms' }}>
            <SystemStage />
          </div>
        </div>
      </div>
    </section>
  )
}

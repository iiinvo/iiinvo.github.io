import { ArrowUpRight, Mail, MapPin } from 'lucide-react'
import { profile } from '@/lib/portfolio-data'
import { CopyEmailButton } from './copy-email-button'
import { Parallax, Reveal, SplitText } from './scroll-motion'
import { SectionLabel } from './section-label'

export function ContactSection() {
  return (
    <section id="contact" className="relative overflow-hidden bg-primary text-primary-foreground">
      <Parallax
        speed={0.1}
        ariaHidden
        className="contact-grid pointer-events-none absolute -inset-y-24 inset-x-0 [mask-image:linear-gradient(to_bottom_right,black,transparent_78%)]"
      />

      <div className="relative mx-auto grid max-w-[1400px] grid-cols-1 gap-12 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:items-end lg:gap-10 lg:px-12 lg:py-36">
        <div className="min-w-0 lg:col-span-8">
          <SectionLabel inverted>Contact</SectionLabel>
          <SplitText
            className="mt-5 max-w-4xl text-4xl font-semibold leading-[1] tracking-[-0.045em] sm:text-5xl lg:text-6xl"
            segments={[
              { text: 'I can walk through the architecture of any of these systems in an interview.' },
            ]}
          />
        </div>

        <Reveal className="min-w-0 lg:col-span-4 lg:justify-self-end">
          <div className="w-full rounded-3xl bg-foreground p-5 text-stage-foreground shadow-2xl shadow-foreground/20 sm:p-6 lg:w-[23rem]">
            <a
              href={`mailto:${profile.email}`}
              className="group flex items-center justify-between gap-3 rounded-2xl bg-background px-4 py-4 text-foreground transition-colors duration-300 hover:bg-accent hover:text-accent-foreground"
            >
              <span className="flex min-w-0 items-center gap-3">
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate text-[15px] font-medium">{profile.email}</span>
              </span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>

            <CopyEmailButton email={profile.email} />

            <p className="mt-5 flex items-center gap-2.5 border-t border-stage-line pt-4 text-sm text-stage-foreground/75">
              <MapPin className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              {profile.location}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

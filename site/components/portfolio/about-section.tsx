import { experience, skills } from '@/lib/portfolio-data'
import { Reveal, SplitText } from './scroll-motion'
import { SectionLabel } from './section-label'

export function AboutSection() {
  return (
    <section id="skills" className="relative border-t border-border py-24 lg:py-32">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-12 xl:gap-20">
        <div className="min-w-0 lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionLabel>About</SectionLabel>
            <SplitText
              className="mt-5 text-4xl font-semibold leading-[0.98] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-[3.6rem]"
              segments={[
                { text: 'Skills and', break: true },
                { text: 'experience', className: 'text-primary' },
              ]}
            />
            <Reveal>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground">
                I started as a data encoder, typing in records a system had failed to capture. That is
                why I build pipelines that can prove what they loaded.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <Reveal className="rounded-3xl border border-border bg-card p-6 sm:p-8">
            <h3 className="border-b border-border pb-5 text-xl font-medium tracking-[-0.02em]">
              Skills
            </h3>
            <div className="grid grid-cols-1 gap-x-8 gap-y-7 pt-6 sm:grid-cols-2">
              {skills.map((skill) => (
                <div key={skill.id}>
                  <h4 className="text-sm font-semibold text-primary">{skill.title}</h4>
                  <ul className="mt-2.5 flex flex-col gap-y-2">
                    {skill.items.map((item) => (
                      <li key={item} className="flex items-center gap-2.5 text-[15px] text-foreground/85">
                        <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-accent" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>

          <div id="experience" className="mt-12 scroll-mt-24">
            <h3 className="border-b border-border pb-4 text-xl font-medium tracking-[-0.02em]">
              Experience and education
            </h3>
            <ol>
              {experience.map((item) => (
                <li key={item.period} className="border-b border-border">
                  <Reveal className="grid gap-2 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                    <span className="text-sm text-muted-foreground sm:pt-0.5">{item.period}</span>
                    <div>
                      <h4 className="text-base font-medium">
                        {item.role}
                        <span className="font-normal text-muted-foreground">, {item.place}</span>
                      </h4>
                      {item.note && (
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {item.note}
                        </p>
                      )}
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

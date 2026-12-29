import type { CSSProperties } from 'react'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { projects, type Project } from '@/lib/portfolio-data'
import { Reveal, SplitText } from './scroll-motion'
import { SectionLabel } from './section-label'

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article className="stack-card group relative grid h-full grid-cols-1 overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-foreground/5 lg:grid-cols-12">
      <div className="relative min-h-[230px] overflow-hidden bg-secondary sm:min-h-[320px] lg:col-span-5 lg:min-h-0">
        <Image
          src={project.image}
          alt={project.imageAlt}
          fill
          sizes="(min-width: 1024px) 42vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
        />
        <span className="absolute left-5 top-5 rounded-xl bg-background/92 px-3 py-1.5 text-xs font-medium text-foreground">
          {project.role}
        </span>
      </div>

      <div className="flex flex-col p-6 sm:p-8 lg:col-span-7">
        <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-muted-foreground">
          {index + 1} / {projects.length}
        </p>
        <h3 className="mt-3 text-balance text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-4xl">
          {project.title}
        </h3>

        <Reveal variant="fade" className="mt-6">
          <ol className="path" aria-label="How it works, step by step">
            {project.steps.map((step, stepIndex) => (
              <li key={step} style={{ '--step': stepIndex } as CSSProperties}>
                <span className="path-line" aria-hidden="true" />
                {step}
              </li>
            ))}
          </ol>
        </Reveal>

        <div className="mt-6 grid gap-5 text-[15px] leading-relaxed sm:grid-cols-[2fr_3fr] sm:gap-8">
          <div>
            <h4 className="font-semibold text-foreground">The problem</h4>
            <p className="mt-1 text-muted-foreground">{project.problem}</p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground">What stands out</h4>
            <p className="mt-1 text-muted-foreground">{project.standout}</p>
          </div>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
          <ul className="flex flex-wrap gap-1.5" aria-label="Stack">
            {project.stack.map((item) => (
              <li
                key={item}
                className="rounded-lg bg-secondary px-2.5 py-1 font-mono text-[11px] text-secondary-foreground"
              >
                {item}
              </li>
            ))}
          </ul>
          <a
            href={project.url}
            className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {project.linkLabel}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  )
}

export function WorkSection() {
  return (
    <section id="work" className="relative py-24 lg:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="min-w-0 lg:col-span-7">
            <SectionLabel>Projects</SectionLabel>
            <SplitText
              className="mt-5 text-4xl font-semibold leading-[0.98] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-6xl"
              segments={[{ text: 'Featured' }, { text: 'projects', className: 'text-primary' }]}
            />
          </div>
          <Reveal className="lg:col-span-5">
            <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
              Four systems built for a semiconductor manufacturer. The source code belongs to my
              employer, so each case study covers the problem, the design and the engineering
              decisions instead.
            </p>
          </Reveal>
        </div>

        <ol className="stack mt-12" style={{ '--count': projects.length } as CSSProperties}>
          {projects.map((project, index) => (
            <li key={project.title} style={{ '--i': index } as CSSProperties}>
              <ProjectCard project={project} index={index} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

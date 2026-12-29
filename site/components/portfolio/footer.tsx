import { ArrowUp } from 'lucide-react'
import { profile } from '@/lib/portfolio-data'

const linkClass = 'rounded-sm transition-colors hover:text-stage-foreground'

export function Footer() {
  return (
    <footer className="bg-foreground text-sm text-stage-foreground/70">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-5 py-10 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
        <p className="max-w-xl">
          These pages contain no employer source code, credentials, host names or business data.
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href={profile.github} className={linkClass}>
            GitHub profile
          </a>
          <a href={profile.resume} className={linkClass}>
            Resume (PDF)
          </a>
          <a href="#top" className={`inline-flex items-center gap-1.5 ${linkClass}`}>
            Back to top
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  )
}

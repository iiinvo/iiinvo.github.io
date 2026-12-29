import { ArrowUpRight } from 'lucide-react'
import { profile } from '@/lib/portfolio-data'
import { Reveal, SplitText } from './scroll-motion'
import { SectionLabel } from './section-label'

const commands = `git clone https://github.com/iiinvo/iiinvo.github.io.git
cd iiinvo.github.io/examples/csv-loader
python loader.py sample_data/products.csv products
python test_loader.py`

export function SampleCodeSection() {
  return (
    <section id="code" className="relative py-24 lg:py-32">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-14 lg:px-12">
        <div className="min-w-0 lg:col-span-5">
          <SectionLabel>Sample code</SectionLabel>
          <SplitText
            className="mt-5 text-4xl font-semibold leading-[0.98] tracking-[-0.045em] text-foreground sm:text-5xl"
            segments={[
              { text: 'Sample code', break: true },
              { text: 'you can run', className: 'text-primary' },
            ]}
          />
          <Reveal>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground">
              A CSV loader written for this portfolio, in plain Python with no dependencies. It
              detects delimiters, repairs short rows, skips files that have not changed, and replaces
              data in one transaction.
            </p>
            <a
              href={profile.sampleCode}
              className="mt-6 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              View the CSV loader on GitHub
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </Reveal>
        </div>

        <Reveal variant="scale" className="min-w-0 lg:col-span-7">
          <pre
            tabIndex={0}
            aria-label="Commands to run the sample"
            className="stage-grid overflow-x-auto rounded-3xl bg-stage p-6 font-mono text-sm leading-loose text-stage-foreground shadow-2xl shadow-foreground/25 sm:p-9"
          >
            <code>{commands}</code>
          </pre>
        </Reveal>
      </div>
    </section>
  )
}

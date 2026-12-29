'use client'

import { Component, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { Rotate3d } from 'lucide-react'
import { skills, type SkillId } from '@/lib/portfolio-data'
import { cn } from '@/lib/utils'
import { useReducedMotion } from './scroll-motion'

const SystemScene = dynamic(() => import('./system-scene'), {
  ssr: false,
  loading: () => <StageLoading />,
})

function StageLoading() {
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-1.5" aria-hidden="true">
      {[0, 180, 360].map((delay) => (
        <span
          key={delay}
          className="h-2 w-2 bg-primary last:bg-accent motion-safe:animate-soft-pulse"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
  )
}

function StageFallback() {
  return (
    <p className="absolute inset-0 m-auto flex max-w-sm items-center px-8 text-center text-sm leading-relaxed text-stage-foreground/70">
      The 3D view needs WebGL, which is not available here. Use the buttons below to see the same
      skills.
    </p>
  )
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

/** The scroll distance the hero stays pinned for; 0 when it is not pinned (small screens). */
function pinTravel(node: HTMLElement | null) {
  const pin = node?.closest('[data-pin]')
  if (!pin?.firstElementChild) return { top: 0, distance: 0 }
  if (getComputedStyle(pin.firstElementChild).position !== 'sticky') return { top: 0, distance: 0 }

  const rect = pin.getBoundingClientRect()
  return { top: rect.top, distance: rect.height - window.innerHeight }
}

export function SystemStage() {
  const [selected, setSelected] = useState<SkillId>(skills[0].id)
  const [inView, setInView] = useState(true)
  const reducedMotion = useReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([])

  useEffect(() => {
    const node = stageRef.current
    if (!node) return

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: '120px 0px',
    })

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const selectFromScroll = () => {
      const { top, distance } = pinTravel(stageRef.current)
      if (distance <= 0) return

      const progress = Math.min(1, Math.max(0, -top / distance))
      const step = Math.min(skills.length - 1, Math.floor(progress * skills.length))
      setSelected(skills[step].id)
    }

    selectFromScroll()
    window.addEventListener('scroll', selectFromScroll, { passive: true })
    window.addEventListener('resize', selectFromScroll)
    return () => {
      window.removeEventListener('scroll', selectFromScroll)
      window.removeEventListener('resize', selectFromScroll)
    }
  }, [])

  const choose = (id: SkillId) => {
    const { top, distance } = pinTravel(stageRef.current)
    if (distance <= 0) {
      setSelected(id)
      return
    }

    // Pinned: move the page to that step, so the next scroll continues from it.
    const step = skills.findIndex((skill) => skill.id === id)
    window.scrollTo({ top: window.scrollY + top + (distance * (step + 0.5)) / skills.length })
  }

  const selectedIndex = skills.findIndex((skill) => skill.id === selected)
  const skill = skills[selectedIndex]

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = skills.length - 1
    const target = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (target === undefined) return

    event.preventDefault()
    choose(skills[target].id)
    tabsRef.current[target]?.focus({ preventScroll: true })
  }

  return (
    <div
      ref={stageRef}
      className="relative w-full min-w-0 overflow-hidden rounded-3xl bg-stage text-stage-foreground shadow-2xl shadow-foreground/25"
    >
      <div className="flex items-center justify-between gap-4 px-5 pt-5 text-sm text-stage-muted sm:px-6">
        <p>What I work with</p>
        <p className="inline-flex items-center gap-1.5" aria-hidden="true">
          <Rotate3d className="h-4 w-4" />
          Drag to rotate
        </p>
      </div>

      <div
        className="relative h-[330px] select-none sm:h-[400px] lg:h-[clamp(240px,calc(100svh-22rem),480px)]"
        role="img"
        aria-label="3D model of six connected machines, one for each skill area. Drag sideways to rotate it."
      >
        <SceneErrorBoundary fallback={<StageFallback />}>
          <SystemScene
            selectedId={selected}
            onSelect={choose}
            reducedMotion={reducedMotion}
            active={inView}
          />
        </SceneErrorBoundary>
      </div>

      <div className="border-t border-stage-line px-5 pb-5 pt-4 sm:px-6">
        <div role="tablist" aria-label="Skill areas" className="flex flex-wrap gap-1.5">
          {skills.map((item, index) => {
            const isSelected = item.id === selected

            return (
              <button
                key={item.id}
                ref={(node) => {
                  tabsRef.current[index] = node
                }}
                id={`skill-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="skill-panel"
                tabIndex={isSelected ? 0 : -1}
                onClick={() => choose(item.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={cn(
                  'min-h-10 rounded-xl border px-3 py-1.5 text-[13px] font-medium transition-colors duration-200',
                  isSelected
                    ? 'border-background bg-background text-foreground'
                    : 'border-stage-line text-stage-foreground/75 hover:border-stage-foreground/30 hover:text-stage-foreground',
                )}
              >
                {item.title}
              </button>
            )
          })}
        </div>

        <div
          id="skill-panel"
          role="tabpanel"
          aria-labelledby={`skill-tab-${skill.id}`}
          className="mt-4 min-h-[6.5rem] sm:min-h-[4.25rem]"
        >
          <ul key={skill.id} className="reveal flex flex-wrap gap-x-5 gap-y-1.5 text-base sm:text-lg">
            {skill.items.map((item) => (
              <li key={item} className="flex items-center gap-2.5 font-medium">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

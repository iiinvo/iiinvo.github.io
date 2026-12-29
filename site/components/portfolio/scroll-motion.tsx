'use client'

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/utils'

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return reduced
}

function useInView<T extends HTMLElement>({
  rootMargin = '0px 0px -10% 0px',
  threshold = 0.12,
}: {
  rootMargin?: string
  threshold?: number
} = {}) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin, threshold },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [rootMargin, threshold])

  return { ref, inView }
}

type RevealVariant = 'up' | 'fade' | 'scale' | 'left'

export function Reveal({
  children,
  className,
  variant = 'up',
  delay = 0,
}: {
  children: ReactNode
  className?: string
  variant?: RevealVariant
  delay?: number
}) {
  const { ref, inView } = useInView<HTMLDivElement>()

  return (
    <div
      ref={ref}
      data-reveal={variant}
      data-visible={inView}
      className={className}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  )
}

export interface TextSegment {
  text: string
  className?: string
  break?: boolean
  tight?: boolean
}

export function SplitText({
  segments,
  className,
  as: Tag = 'h2',
  ariaLabel,
  delay = 0,
}: {
  segments: TextSegment[]
  className?: string
  as?: 'h1' | 'h2' | 'h3'
  ariaLabel?: string
  delay?: number
}) {
  const { ref, inView } = useInView<HTMLHeadingElement>({ threshold: 0.2 })
  const nodes: ReactNode[] = []
  let wordIndex = 0

  segments.forEach((segment, segmentIndex) => {
    const words = segment.text.split(' ').filter(Boolean)

    words.forEach((word, indexInSegment) => {
      const order = wordIndex++

      nodes.push(
        <span
          key={`${segmentIndex}-${indexInSegment}`}
          className="-my-[0.16em] inline-block overflow-hidden py-[0.16em] align-bottom"
        >
          <span
            data-split-word=""
            className={cn('inline-block', segment.className)}
            style={{ '--word-delay': `${delay + order * 55}ms` } as CSSProperties}
          >
            {word}
          </span>
        </span>,
      )

      if (indexInSegment < words.length - 1) nodes.push(' ')
    })

    if (segment.break) {
      nodes.push(<br key={`break-${segmentIndex}`} />)
    } else if (segments[segmentIndex + 1] && !segments[segmentIndex + 1].tight) {
      nodes.push(' ')
    }
  })

  return (
    <Tag
      ref={ref}
      data-split-text=""
      data-visible={inView}
      aria-label={ariaLabel}
      className={className}
    >
      {nodes}
    </Tag>
  )
}

export function Parallax({
  children,
  speed = 0.1,
  className,
  ariaHidden = false,
}: {
  children?: ReactNode
  speed?: number
  className?: string
  ariaHidden?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current
    const parent = node?.parentElement
    if (!node || !parent) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0

    const update = () => {
      frame = 0
      const rect = parent.getBoundingClientRect()
      const offset = rect.top + rect.height / 2 - window.innerHeight / 2
      node.style.transform = `translate3d(0, ${(-offset * speed).toFixed(2)}px, 0)`
    }

    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [speed])

  return (
    <div ref={ref} aria-hidden={ariaHidden || undefined} className={className}>
      {children}
    </div>
  )
}

export function ScrollProgress({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    let frame = 0

    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      node.style.transform = `scaleX(${progress.toFixed(4)})`
    }

    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [])

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cn(
        'pointer-events-none block h-[2px] w-full origin-left scale-x-0 bg-accent',
        className,
      )}
    />
  )
}

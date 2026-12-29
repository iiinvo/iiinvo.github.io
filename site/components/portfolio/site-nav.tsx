'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { profile } from '@/lib/portfolio-data'
import { cn } from '@/lib/utils'
import { ScrollProgress } from './scroll-motion'

const navLinks = [
  { label: 'Projects', href: '#work', id: 'work' },
  { label: 'More systems', href: '#more', id: 'more' },
  { label: 'Sample code', href: '#code', id: 'code' },
  { label: 'Skills', href: '#skills', id: 'skills' },
]

const sectionIds = ['work', 'more', 'code', 'skills', 'contact']

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <a
      href="#top"
      onClick={onNavigate}
      aria-label={`${profile.name} — back to top`}
      className="inline-flex shrink-0 items-center gap-3 rounded-lg"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-foreground font-mono text-[11px] font-medium tracking-[-0.02em] text-background">
        {profile.initials}
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-background bg-accent"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-[-0.015em] text-foreground">
          {profile.name}
        </span>
        <span className="mt-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Portfolio
        </span>
      </span>
    </a>
  )
}

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const updateActiveSection = () => {
      const probe = window.innerHeight * 0.38
      let current = ''

      for (const id of sectionIds) {
        const section = document.getElementById(id)
        if (!section) continue

        const rect = section.getBoundingClientRect()
        if (rect.top <= probe && rect.bottom > probe) {
          current = id
          break
        }
      }

      setActive(current)
    }

    updateActiveSection()
    window.addEventListener('scroll', updateActiveSection, { passive: true })
    window.addEventListener('resize', updateActiveSection)

    return () => {
      window.removeEventListener('scroll', updateActiveSection)
      window.removeEventListener('resize', updateActiveSection)
    }
  }, [])

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    const previouslyFocused = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        return
      }

      if (event.key !== 'Tab') return

      const focusables = menuRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      if (!focusables?.length) return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const desktopQuery = window.matchMedia('(min-width: 768px)')
    const onBreakpointChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    desktopQuery.addEventListener('change', onBreakpointChange)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
      desktopQuery.removeEventListener('change', onBreakpointChange)
      previouslyFocused?.focus?.()
    }
  }, [open])

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-300',
          scrolled || open
            ? 'border-border/80 bg-background/90 backdrop-blur-md'
            : 'border-transparent bg-transparent',
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
          <Brand />

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => {
              const isActive = active === link.id
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={cn(
                    'relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-200',
                    isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-x-3.5 -bottom-0.5 h-0.5 origin-left bg-primary transition-transform duration-300',
                      isActive ? 'scale-x-100' : 'scale-x-0',
                    )}
                  />
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="#contact"
              className="group hidden h-10 items-center gap-2 rounded-xl bg-foreground px-4 text-sm font-medium text-background transition-colors duration-300 hover:bg-primary md:inline-flex"
            >
              Contact
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background/70 text-foreground transition-colors hover:bg-secondary md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
        <ScrollProgress className="absolute inset-x-0 -bottom-px" />
      </header>

      {open && (
        <div
          ref={menuRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-50 flex flex-col bg-background md:hidden"
        >
          <div className="flex h-[72px] shrink-0 items-center justify-between px-5 sm:px-8">
            <Brand onNavigate={() => setOpen(false)} />
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground transition-colors hover:bg-secondary"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Mobile" className="flex flex-1 flex-col justify-between overflow-y-auto px-5 pb-8 pt-6 sm:px-8">
            <ul className="flex flex-col">
              {navLinks.map((link) => (
                <li key={link.href} className="border-b border-border">
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline justify-between gap-4 py-5 text-4xl font-semibold tracking-[-0.045em] text-foreground sm:text-5xl"
                  >
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Email
              </p>
              <a
                href={`mailto:${profile.email}`}
                className="mt-2 block break-all text-xl font-medium tracking-[-0.02em] text-primary underline decoration-primary/30 underline-offset-4"
              >
                {profile.email}
              </a>
              <a
                href="#contact"
                onClick={() => setOpen(false)}
                className="mt-6 inline-flex h-12 items-center gap-3 rounded-xl bg-foreground px-5 text-sm font-medium text-background transition-colors hover:bg-primary"
              >
                Contact
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </nav>
        </div>
      )}
    </>
  )
}

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SectionLabelProps {
  children: ReactNode
  inverted?: boolean
  className?: string
}

export function SectionLabel({ children, inverted = false, className }: SectionLabelProps) {
  return (
    <p
      className={cn(
        'flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em]',
        inverted ? 'text-stage-foreground/65' : 'text-muted-foreground',
        className,
      )}
    >
      <span aria-hidden="true" className="size-2 shrink-0 bg-accent" />
      <span>{children}</span>
    </p>
  )
}

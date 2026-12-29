import { cn } from './cn.js'

// A few figures about one thing, side by side. SeferUI (Apple) has the same `Facts` and `Fact`.

/** A row of `Fact`s with a hairline above and below. It wraps where there is no room for them side by side. */
export function Facts({ className, ...props }) {
  return <dl data-slot="facts" className={cn('m-0 flex min-w-0 flex-wrap gap-x-10 gap-y-4 border-y border-divider py-4', className)} {...props} />
}

/**
 * One figure: a quiet `label`, the value large, and under it whatever explains it (`children`: a line of text, a `ProgressBar`, a link).
 */
export function Fact({ label, value, className, children, ...props }) {
  return (
    <div data-slot="fact" className={cn('flex min-w-40 flex-1 flex-col gap-1', className)} {...props}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="m-0 flex min-w-0 flex-col gap-1.5">
        <span data-slot="fact-value" className="text-lg font-semibold [overflow-wrap:anywhere]">{value}</span>
        {children ? <div className="min-w-0 text-xs text-muted-foreground">{children}</div> : null}
      </dd>
    </div>
  )
}

import { cn } from './cn.js'

const segment = 'rounded-sm px-3 py-1 text-[13px] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[current=page]:bg-background aria-pressed:bg-background pointer-coarse:py-2'

/**
 * Views of one page as a quiet switch: a tinted track with the chosen one on the page's color. An option (`{ value, label, href,
 * current, onSelect }`) with an `href` is a link, drawn with `Link` (the router's, given `linkProps` such as `scroll` or `prefetch`);
 * without one it is a button. The chosen option is the one whose `value` is the control's, unless it says `current` itself.
 */
export function SegmentedControl({ label, options, value, onValueChange, Link = 'a', linkProps, className, itemClassName }) {
  return (
    <div role="group" aria-label={label} data-slot="segmented-control" className={cn('flex w-fit max-w-full flex-wrap gap-0.5 rounded-md bg-selected p-0.5', className)}>
      {options.map((option) => {
        const key = option.value ?? option.label
        const chosen = option.current ?? (option.value !== undefined && option.value === value)
        return option.href
          ? <Link key={key} {...linkProps} href={option.href} className={cn(segment, itemClassName)} aria-current={chosen ? 'page' : undefined}>{option.label}</Link>
          : <button key={key} type="button" className={cn(segment, itemClassName)} aria-pressed={chosen} onClick={() => { option.onSelect?.(); onValueChange?.(option.value) }}>{option.label}</button>
      })}
    </div>
  )
}

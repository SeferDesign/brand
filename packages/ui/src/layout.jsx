import { X } from 'lucide-react'
import { Children } from 'react'
import { cn } from './cn.js'
import { Input } from './input.jsx'

// The small layout pieces every app draws the same way: a hairline, a capsule chip, a strip of chips and the filter bar.
// SeferUI (Apple) has the same four: Hairline, Chip, GroupStrip, FilterBar. `PageHeading` is web only (an Apple screen's title is its navigation title).

/**
 * A hairline between two parts of a page, in the brand's divider color (`--divider`, lighter than a border). A line across by default;
 * `vertical` draws one down, for a row of controls (give it a height, or put it in a flex row).
 */
export function Hairline({ vertical = false, className, ...props }) {
  return <div role="separator" aria-orientation={vertical ? 'vertical' : 'horizontal'} className={cn('shrink-0 bg-divider', vertical ? 'w-px self-stretch' : 'h-px w-full', className)} {...props} />
}

/**
 * A capsule chip: a hairline outline, small quiet text, an optional icon (any element, tinted by `tint`, which is a CSS color), a color
 * dot (`color`, a client's or a calendar's) and a quieter `detail` after the text. Pass `as="a"` with an `href` (or `as="button"`) for one you
 * can press.
 *
 * A chip that can be taken away takes `onRemove` (named by `removeLabel`, else "Remove <text>"). For another button at its end, `action` is
 * { label, icon, onClick }, and optionally: `text`, a word shown after the icon; `href`, which makes it a link; `reveal: 'hover'`, which keeps it
 * out of sight until the chip is pointed at or tabbed to (where there is no pointer to hover with, it always shows). A chip with a button of
 * its own stays a span: a button cannot sit inside a link or another button.
 */
export function Chip({ as: Tag = 'span', icon, color, tint, detail, onRemove, removeLabel, action, className, children, ...props }) {
  const buttons = [
    action,
    onRemove ? { label: removeLabel ?? (typeof children === 'string' ? `Remove ${children}` : 'Remove'), icon: <X />, onClick: onRemove } : null,
  ].filter(Boolean)
  return (
    <Tag
      data-slot="chip"
      className={cn('group/chip inline-flex h-6 min-w-0 max-w-full items-center gap-1.5 rounded-full border border-divider bg-muted/40 px-2 text-xs font-medium text-muted-foreground outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 [a&]:hover:bg-hover [button&]:hover:bg-hover [&_svg]:size-3.5 [&_svg]:shrink-0', buttons.length && 'pr-0.5', className)}
      {...props}
    >
      {color ? <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} /> : null}
      {icon ? <span aria-hidden="true" className="inline-flex shrink-0" style={tint ? { color: tint } : undefined}>{icon}</span> : null}
      <span className="min-w-0 truncate">{children}</span>
      {detail ? <span className="min-w-0 truncate font-normal">{detail}</span> : null}
      {buttons.length ? (
        <span className="-ml-0.5 inline-flex shrink-0 items-center">
          {buttons.map((button) => <ChipButton key={button.label} {...button} />)}
        </span>
      ) : null}
    </Tag>
  )
}

function ChipButton({ label, icon, text, href, reveal, onClick, disabled }) {
  const Tag = href ? 'a' : 'button'
  return (
    <Tag
      {...(href ? { href } : { type: 'button', disabled })}
      aria-label={label}
      title={text ? undefined : label}
      onClick={onClick}
      className={cn(
        'inline-flex h-5 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-full outline-none hover:bg-hover hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50',
        text ? 'px-1.5 text-foreground [&_svg]:size-3' : 'w-5',
        reveal === 'hover' && 'max-w-0 px-0 opacity-0 transition-[max-width,opacity,padding] focus-visible:max-w-32 focus-visible:opacity-100 group-hover/chip:max-w-32 group-hover/chip:opacity-100 [@media(hover:none)]:max-w-32 [@media(hover:none)]:opacity-100',
        reveal === 'hover' && text && 'focus-visible:px-1.5 group-hover/chip:px-1.5 [@media(hover:none)]:px-1.5',
      )}
    >
      <span aria-hidden="true" className="inline-flex">{icon}</span>
      {text ? <span>{text}</span> : null}
    </Tag>
  )
}

/**
 * A quiet strip of chips above a list, not rows in it (a day's birthdays): they wrap, and nothing shows while there are none. `label` names the
 * list for a screen reader. Give it `Chip`s, or anything that is one chip.
 */
export function GroupStrip({ label, className, children }) {
  const items = Children.toArray(children)
  if (!items.length) return null
  return (
    <ul aria-label={label} className={cn('m-0 flex list-none flex-wrap gap-1.5 p-0', className)}>
      {items.map((item, index) => <li key={item.key ?? index}>{item}</li>)}
    </ul>
  )
}

/**
 * The filter bar every list page shares: a GET form that keeps its choices in the address, so a filtered page can be linked to and
 * reloaded. Left to right: `start` (a Select button), the search box, the filters (rich selects, each only its icon until something is
 * chosen, and checkboxes), `end` (a control that acts at once instead of filtering), the submit button and, while `active`, Clear. On a
 * phone the filters wrap, two to a row.
 *
 * `search` is `{ name, defaultValue, placeholder, label?, className? }` for the box (omit for none). `action` is the page's own path, which
 * Clear returns to (`clear` when that differs). `formKey` changes with the page's current filters, so the form starts again from them.
 * `submit` is the button's words; `null` for none, when the filters submit the form themselves (`FilterMenu`).
 * `Link` is the router's link (Next's `Link`) for Clear; a plain anchor by default.
 */
export function FilterBar({ action, clear = action, search, start, end, active = false, submit = 'Filter', formKey, Link = 'a', children }) {
  return (
    <form key={formKey} action={action} data-slot="filter-bar" className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
      {start}
      <div className="flex min-w-0 basis-full flex-wrap items-center gap-x-4 gap-y-3 sm:flex-1 sm:basis-0 sm:justify-end">
        {search ? <Input name={search.name} defaultValue={search.defaultValue || ''} placeholder={search.placeholder || 'Search…'} className={search.className || 'w-full sm:w-56'} aria-label={search.label || 'Search'} /> : null}
        {children}
        {end}
        {submit ? <button type="submit" className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-3 text-xs font-medium shadow-xs outline-none transition-[color,background-color,transform] duration-150 ease-out hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.97]">{submit}</button> : null}
        {active ? <Link href={clear} className="text-sm text-muted-foreground hover:underline">Clear</Link> : null}
      </div>
    </form>
  )
}

/**
 * The title row every page starts with, in the shell's classes (`shell.css`): the title on the left, what you can do on the right (`children`,
 * stacked under 40 rem). `detail` sits beside the title, smaller and quieter (a day's date); `description` is a line under it.
 */
export function PageHeading({ title, detail, description, centre, children }) {
  return (
    <div className="page-heading">
      <div className="grid gap-1">
        <h1>{title}{detail ? <span className="ml-2 align-baseline text-base font-medium text-muted-foreground">{detail}</span> : null}</h1>
        {description ? <p className="page-description">{description}</p> : null}
      </div>
      {centre ? <div className="heading-centre">{centre}</div> : null}
      {children ? <div className="heading-actions">{children}</div> : null}
    </div>
  )
}

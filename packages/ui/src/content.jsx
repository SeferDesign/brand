import { cn } from './cn.js'

// The layout (guidelines/calm.md): the page as an inset sheet in the window's chrome, sections without cards, one quiet line per row.
// SeferUI (Apple) has the same: ContentSheet, ListSection, lineRow (`ListRow` here), MetaText, Properties, Property.

/**
 * The page, inset and rounded in the window's `chrome`, beside the sidebar. `toolbar` is the row at the top of the sheet (the page's title and
 * its controls; on Apple that is the system's toolbar). Under 48 rem the page fills the screen with no sheet.
 */
export function ContentSheet({ toolbar, className, children, ...props }) {
  return (
    <div data-slot="content-sheet" className="flex min-h-0 min-w-0 flex-1 flex-col bg-background md:bg-chrome md:p-(--sheet-inset)">
      <div className="flex min-h-0 flex-1 flex-col overflow-clip bg-background md:rounded-(--radius-sheet) md:border md:border-divider">
        {toolbar ? <div className="flex min-h-(--toolbar-height) shrink-0 flex-wrap items-center justify-between gap-2 px-(--row-inset)">{toolbar}</div> : null}
        <div data-slot="page" className={cn('flex min-h-0 flex-1 flex-col', toolbar && 'md:overflow-auto', className)} {...props}>{children}</div>
      </div>
    </div>
  )
}

/** A heading with its rows under it, no card. `detail` sits beside the title, quieter; `accessory` is at the far end; `danger` is for what is late. */
export function ListSection({ title, detail, accessory, danger = false, className, children, ...props }) {
  return (
    <section data-slot="list-section" className={cn('min-w-0', className)} {...props}>
      <div className="flex items-center gap-2 px-(--row-inset) pb-1">
        <h2 className={cn('flex items-baseline gap-2 text-[0.78125rem] font-semibold', danger ? 'text-danger' : 'text-muted-foreground')}>
          {title}
          {detail ? <span className="text-xs font-normal text-muted-foreground">{detail}</span> : null}
        </h2>
        {accessory ? <span className="ml-auto">{accessory}</span> : null}
      </div>
      {children}
    </section>
  )
}

/**
 * One row of a `ListSection`, set in from the page's edges so its fill is a rounded shape of its own. Pass `as="a"` with an `href` for a row
 * that opens something. A long title wraps and the row grows.
 */
export function ListRow({ as: Tag = 'div', selected = false, className, ...props }) {
  return (
    <Tag
      data-slot="list-row"
      data-selected={selected || undefined}
      aria-current={selected ? 'true' : undefined}
      className={cn('mx-(--sheet-inset) flex min-h-(--compact-row-height) min-w-0 items-center gap-2 rounded-md px-[calc(var(--row-inset)-var(--sheet-inset))] py-1 text-sm outline-none hover:bg-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[selected]:bg-selected', className)}
      {...props}
    />
  )
}

/** The quiet text on a row that would otherwise be a chip: a project, a date. `danger` is for what is late. */
export function MetaText({ icon, danger = false, className, children, ...props }) {
  return (
    <span data-slot="meta-text" className={cn('inline-flex min-w-0 items-center gap-1 text-xs [&_svg]:size-3 [&_svg]:shrink-0', danger ? 'text-danger' : 'text-muted-foreground', className)} {...props}>
      {icon ? <span aria-hidden="true" className="inline-flex shrink-0">{icon}</span> : null}
      {children}
    </span>
  )
}

/**
 * One field of a form as a line: its name, its control, a hairline under them. No box around it. Stack them in a column no wider than
 * `--form-width`. The row is a `<label>`, so the name names the control; pass `as="div"` for more than one control.
 */
export function FieldRow({ as: Tag = 'label', label, className, children, ...props }) {
  return (
    <Tag data-slot="field-row" className={cn('flex min-h-10 min-w-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-divider py-1 text-sm', className)} {...props}>
      <span className="w-28 shrink-0 text-muted-foreground">{label}</span>
      {/* The hairline is the field's edge: its control draws none until it has the focus. */}
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2 [&_button[aria-haspopup]:not(:focus-visible)]:border-transparent [&_button[aria-haspopup]]:shadow-none [&_input:not(:focus-visible)]:border-transparent [&_input]:shadow-none">{children}</span>
    </Tag>
  )
}

/** Label and value pairs, for an inspector or a side column. Give it `Property`s. */
export function Properties({ className, ...props }) {
  return <dl data-slot="properties" className={cn('m-0 grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2.5 text-[0.8125rem]', className)} {...props} />
}

/** One label and its value in `Properties`. */
export function Property({ label, children }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="m-0 min-w-0 [overflow-wrap:anywhere]">{children}</dd>
    </>
  )
}

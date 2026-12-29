import { cn } from './cn.js'

// What has happened to one thing, newest first, one line each. SeferUI (Apple) has the same `ActivityList` and `ActivityRow`.

export function ActivityList({ className, ...props }) {
  return <ol data-slot="activity-list" className={cn('m-0 grid list-none gap-3 p-0 text-[0.8125rem]', className)} {...props} />
}

/**
 * One event: an icon (any element), what happened (`children`), when (`time`, already in words; `dateTime` is the same instant for a
 * machine) and, under it, anything longer such as a comment's text (`detail`).
 */
export function ActivityItem({ icon, time, dateTime, detail, className, children, ...props }) {
  return (
    <li data-slot="activity-item" className={cn('grid grid-cols-[1rem_minmax(0,1fr)_auto] items-baseline gap-x-2.5', className)} {...props}>
      <span aria-hidden="true" className="inline-flex justify-center self-start pt-0.5 text-muted-foreground [&_svg]:size-3.5">{icon}</span>
      <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
      {time ? <time dateTime={dateTime} className="whitespace-nowrap text-xs text-muted-foreground">{time}</time> : <span />}
      {detail ? <div className="col-start-2 col-end-4 mt-1 min-w-0 text-muted-foreground [overflow-wrap:anywhere]">{detail}</div> : null}
    </li>
  )
}

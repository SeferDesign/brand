import { cn } from './cn.js'

/** The browser's own checkbox, filled with the app's accent. Wrap it in a label, or give it `aria-label`. */
export function Checkbox({ className, ...props }) {
  return <input type="checkbox" data-slot="checkbox" className={cn('size-4 shrink-0 accent-primary', className)} {...props} />
}

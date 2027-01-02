'use client'

import { Toaster as Sonner } from 'sonner'
import { cn } from './cn.js'

/** Toasts at the bottom right with a close button, colored by the roles (ui.css), so they follow the page's theme. Mount one at the root. */
function Toaster({ className, ...props }) {
  return <Sonner position="bottom-right" closeButton className={cn('brand-toaster', className)} {...props} />
}

export { Toaster }

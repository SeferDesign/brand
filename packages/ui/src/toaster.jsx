'use client'

import { Toaster as Sonner } from 'sonner'

/** Toasts at the bottom right, in the system's theme, with a close button. Mount one at the root. */
function Toaster(props) {
  return <Sonner position="bottom-right" theme="system" richColors closeButton {...props} />
}

export { Toaster }

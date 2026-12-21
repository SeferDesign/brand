import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Class names joined, with the later Tailwind class winning over an earlier one that sets the same thing. */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

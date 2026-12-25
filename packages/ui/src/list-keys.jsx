'use client'
import { useEffect, useRef } from 'react'

const ROWS = '[data-list-row]'

/** Where a selection `by` steps from `index` (-1 for none) lands in a list of `count`: it stops at the ends. */
export function movedIndex(index, count, by) {
  if (!count) return -1
  if (index < 0) return by > 0 ? 0 : count - 1
  return Math.min(Math.max(index + by, 0), count - 1)
}

/**
 * A list's keyboard: ↑ and ↓ move focus between the rows marked `data-list-row` (give them `tabIndex={-1}`) inside the element the
 * returned ref is on, Return opens the row (its `[data-list-open]`, else its first link), Escape leaves it, and each of `keys` ('d', ' ')
 * is called with the row. Nothing is taken while the person is typing, in a dialog or menu, or holding ⌘, ⌥ or Ctrl.
 * The Apple twin is SeferUI's `listKeys`.
 */
export function useListKeys(keys = {}) {
  const ref = useRef(null)
  const latest = useRef(keys)
  latest.current = keys
  useEffect(() => {
    const onKeyDown = (event) => {
      const list = ref.current
      if (!list || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target
      if (target?.closest?.('input, textarea, select, [contenteditable="true"], [role="dialog"], [role="menu"], [role="listbox"]')) return
      const rows = [...list.querySelectorAll(ROWS)].filter((row) => row.getClientRects().length)
      const row = target?.closest?.(ROWS)
      const index = rows.indexOf(row)
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        // Only from the page itself or from a row: elsewhere the arrows are the control's own.
        if (index < 0 && target !== document.body && target !== list) return
        const next = rows[movedIndex(index, rows.length, event.key === 'ArrowDown' ? 1 : -1)]
        if (!next) return
        event.preventDefault()
        next.focus()
        next.scrollIntoView({ block: 'nearest' })
        return
      }
      // The rest act on the focused row itself, so Return or Space on a button inside it still presses the button.
      if (index < 0 || target !== row) return
      if (event.key === 'Escape') { event.preventDefault(); row.blur() } else if (event.key === 'Enter') {
        event.preventDefault()
        ;(row.querySelector('[data-list-open]') || row.querySelector('a[href]'))?.click()
      } else if (latest.current[event.key]) {
        event.preventDefault()
        latest.current[event.key](row)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])
  return ref
}

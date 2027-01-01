import { ChevronLeft, ChevronRight, Ellipsis } from 'lucide-react'
import { buttonVariants } from './button.jsx'
import { cn } from './cn.js'

// The first and last page, the ones beside the current page, and a gap for the rest.
function pageItems(currentPage, pageCount) {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1)
  if (currentPage <= 3) return [1, 2, 3, 4, 'ellipsis', pageCount]
  if (currentPage >= pageCount - 2) return [1, 'ellipsis', pageCount - 3, pageCount - 2, pageCount - 1, pageCount]
  return [1, 'ellipsis', currentPage - 1, currentPage, currentPage + 1, 'ellipsis', pageCount]
}

const disabled = '[&[aria-disabled=true]]:pointer-events-none [&[aria-disabled=true]]:opacity-50'

/**
 * Previous, page numbers and Next. `linkProps(page)` gives each link's props: a real `href` for pages kept in the address (drawn with
 * `Link`, the router's), or `href="#"` with an `onClick` for pages kept in state.
 */
export function Pagination({ currentPage, pageCount, linkProps, Link = 'a', label = 'Pagination', className }) {
  const step = (page, name, children, atEnd) => (
    <li data-slot="pagination-item">
      <Link data-slot="pagination-link" aria-label={name} className={cn(buttonVariants({ variant: 'ghost' }), disabled, 'gap-1 px-2.5')}
        {...linkProps(page)} aria-disabled={atEnd} tabIndex={atEnd ? -1 : undefined}>{children}</Link>
    </li>
  )
  return (
    <nav aria-label={label} data-slot="pagination" className={cn('mx-auto flex w-full justify-center', className)}>
      <ul data-slot="pagination-content" className="flex flex-row items-center gap-1">
        {step(Math.max(1, currentPage - 1), 'Go to previous page', <><ChevronLeft /><span className="hidden sm:block">Previous</span></>, currentPage === 1)}
        {pageItems(currentPage, pageCount).map((page, index) => (
          <li key={`${page}-${index}`} data-slot="pagination-item">
            {page === 'ellipsis' ? (
              <span data-slot="pagination-ellipsis" className="flex size-9 items-center justify-center">
                <Ellipsis className="size-4" aria-hidden="true" />
                <span className="sr-only">More pages</span>
              </span>
            ) : (
              <Link data-slot="pagination-link" data-active={page === currentPage} aria-current={page === currentPage ? 'page' : undefined}
                className={cn(buttonVariants({ variant: page === currentPage ? 'outline' : 'ghost', size: 'icon' }), disabled)} {...linkProps(page)}>{page}</Link>
            )}
          </li>
        ))}
        {step(Math.min(pageCount, currentPage + 1), 'Go to next page', <><span className="hidden sm:block">Next</span><ChevronRight /></>, currentPage === pageCount)}
      </ul>
    </nav>
  )
}

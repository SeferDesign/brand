import { LoaderIcon } from 'lucide-react'
import { cn } from './cn.js'

function Spinner({ className, ...props }) {
  return <LoaderIcon role="status" aria-label="Loading" className={cn('size-4 animate-spin', className)} {...props} />
}

export { Spinner }

'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from './cn.js'

/**
 * A round picture of a person, or their initials (`initials`, else the first letter of `name`) until it loads and where there is none:
 * no `src`, or one that fails. Decorative: the name is beside it.
 */
export function Avatar({ src, name = '?', initials, className }) {
  const image = useRef(null)
  const [status, setStatus] = useState({ src, state: 'loading' })
  const state = status.src === src ? status.state : 'loading'

  // A picture the server drew can finish, or fail, before React is listening.
  useEffect(() => {
    const node = image.current
    if (node?.complete) setStatus({ src, state: node.naturalWidth ? 'loaded' : 'failed' })
  }, [src])

  return (
    <span aria-hidden="true" data-slot="avatar" className={cn('relative inline-flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-[10px] font-medium uppercase text-muted-foreground', className)}>
      {state === 'loaded' ? null : initials ?? name.slice(0, 1)}
      {src && state !== 'failed' ? (
        <img ref={image} src={src} alt="" referrerPolicy="no-referrer" onLoad={() => setStatus({ src, state: 'loaded' })} onError={() => setStatus({ src, state: 'failed' })}
          className={cn('absolute inset-0 size-full object-cover', state !== 'loaded' && 'opacity-0')} />
      ) : null}
    </span>
  )
}

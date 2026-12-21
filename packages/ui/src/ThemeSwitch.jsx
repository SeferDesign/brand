'use client'

import { useState } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'
import { themeAttribute, themeCookieValue, themeOf, themeOptions, themeSample } from '@seferdesign/brand'
import { cn } from './cn.js'

const icons = { light: Sun, dark: Moon, system: Monitor }

/**
 * Light | Dark | System, with a small preview of Light and Dark under it. The choice applies at once (`data-theme` on <html>, none for the
 * system's) and is kept in the app's cookie (`themeCookie(app)`) for a year, so the server can draw it from the first paint:
 *
 *   const choice = themeOf((await cookies()).get(themeCookie('pm'))?.value)
 *   <html data-theme={themeAttribute(choice)}>
 *   <ThemeSwitch app="pm" initial={choice} />
 *
 * `app` is the app's theme in @seferdesign/brand: it names the cookie and the colors the previews are drawn in. `previews={false}` leaves them out.
 */
export default function ThemeSwitch({ app, initial = 'system', previews = true, label = 'Theme', className }) {
  const [theme, setTheme] = useState(themeOf(initial))
  const choose = (next) => {
    setTheme(next)
    const root = document.documentElement
    const attribute = themeAttribute(next)
    if (attribute) root.setAttribute('data-theme', attribute)
    else root.removeAttribute('data-theme')
    document.cookie = themeCookieValue(app, next)
  }
  return (
    <div data-slot="theme-switch" className={cn('grid gap-3', className)}>
      <div role="radiogroup" aria-label={label} className="inline-flex w-fit rounded-md border border-border p-0.5">
        {themeOptions.map(([value, text]) => {
          const Icon = icons[value]
          return (
            <button key={value} type="button" role="radio" aria-checked={theme === value} onClick={() => choose(value)}
              className={cn('inline-flex items-center gap-1.5 rounded px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50', theme === value ? 'bg-accent font-medium text-accent-foreground' : 'text-muted-foreground hover:text-foreground')}>
              <Icon className="size-3.5" aria-hidden="true" />{text}
            </button>
          )
        })}
      </div>
      {previews && (
        <div className="flex flex-wrap gap-3" aria-hidden="true">
          {themeOptions.slice(0, 2).map(([mode, text]) => <ThemeSample key={mode} app={app} mode={mode} label={text} chosen={theme === 'system' || theme === mode} />)}
        </div>
      )}
    </div>
  )
}

/** A small made-up window drawn in one theme (its own colors, whatever the page is in), so the choice can be judged before it is made. The one(s) in use are outlined. */
export function ThemeSample({ app, mode, label, chosen = false }) {
  return (
    <div className="grid gap-1">
      <div style={themeSample(mode, app)} className={cn('flex h-24 w-40 overflow-hidden rounded-lg border bg-background text-foreground', chosen ? 'border-ring ring-2 ring-ring/40' : 'border-border')}>
        <div className="grid w-10 shrink-0 content-start gap-1.5 border-r border-sidebar-border bg-sidebar p-2">
          <span className="h-1.5 rounded-full bg-sidebar-primary" />
          <span className="h-1.5 rounded-full bg-muted-foreground/40" />
          <span className="h-1.5 rounded-full bg-muted-foreground/40" />
        </div>
        <div className="grid flex-1 content-start gap-1.5 p-2">
          <span className="h-2 w-16 rounded-full bg-foreground" />
          <div className="grid gap-1 rounded-md border border-border bg-card p-1.5">
            <div className="flex items-center gap-1.5"><span className="size-2 rounded-full border border-info" /><span className="h-1.5 w-14 rounded-full bg-card-foreground" /></div>
            <div className="flex items-center gap-1"><span className="h-2 w-8 rounded-full bg-info-soft" /><span className="h-2 w-6 rounded-full bg-warning-soft" /><span className="h-2 w-5 rounded-full bg-danger-soft" /></div>
          </div>
          <div className="grid gap-1 rounded-md border border-border bg-card p-1.5">
            <div className="flex items-center gap-1.5"><span className="size-2 rounded-full border border-success bg-success" /><span className="h-1.5 w-10 rounded-full bg-muted-foreground" /></div>
          </div>
        </div>
      </div>
      {label && <span className="text-xs text-muted-foreground">{label}</span>}
    </div>
  )
}

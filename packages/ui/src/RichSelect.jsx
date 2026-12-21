'use client';

import { Check, ChevronDown } from 'lucide-react';
import { cn } from './cn.js';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './dropdown-menu.jsx';

/**
 * A select whose options can carry a logo, a color dot or an icon, and a second line. It looks like a form field and
 * works from the keyboard (arrows, type to jump, Enter, Escape). `options` is [{ value, label, triggerLabel?, description?, icon?, disabled? }],
 * where `triggerLabel` is what the closed select says when it is chosen, if not its label ("Me" for "Me (rob)"), and `icon` is any element (`SourceLogo`, `ColorDot`, `Avatar`, a lucide icon). Use it where a plain <select> would drop that.
 */
export default function RichSelect({ value, onValueChange, options, placeholder = 'Choose…', disabled = false, id, 'aria-label': ariaLabel, className, compactValue }) {
  const selected = options.find((option) => option.value === value) || null;
  // In a row of filters: while `compactValue` (no filter) is chosen the select is just its icon, and opens into its value once another is.
  const compact = compactValue !== undefined && value === compactValue && Boolean(selected?.icon);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <button type="button" id={id} aria-label={ariaLabel} aria-haspopup="listbox"
          title={compact ? ariaLabel : undefined}
          className={cn('flex h-9 w-full min-w-0 items-center gap-2 rounded-md border border-input bg-transparent px-3 text-left text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0', className, compact && 'w-auto px-2.5 sm:w-auto')}>
          {selected?.icon}
          {compact ? null : <span className={cn('min-w-0 flex-1 truncate', !selected && 'text-muted-foreground')}>{selected ? (selected.triggerLabel ?? selected.label) : placeholder}</span>}
          {selected?.description && !compact ? <span className="shrink-0 text-xs text-muted-foreground">{selected.description}</span> : null}
          {compact ? null : <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-(--radix-dropdown-menu-trigger-width) min-w-56">
        {options.length === 0 ? <div className="px-2 py-1.5 text-sm text-muted-foreground">Nothing to choose</div> : null}
        {options.map((option) => (
          <DropdownMenuItem key={option.value} disabled={option.disabled} onSelect={() => onValueChange(option.value)} role="option" aria-selected={option.value === value}>
            {option.icon}
            <span className="min-w-0 flex-1 truncate">{option.label}</span>
            {option.description ? <span className="shrink-0 text-xs text-muted-foreground">{option.description}</span> : null}
            <Check className={cn('size-4 shrink-0', option.value === value ? 'opacity-100' : 'opacity-0')} aria-hidden="true" />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

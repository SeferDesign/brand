'use client';

import { ArrowUp, ChevronDown } from 'lucide-react';
import { Button } from './button.jsx';
import { cn } from './cn.js';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './dropdown-menu.jsx';

// The box you write in: a comment, a message. SeferUI (Apple) has the same `Composer`.

/**
 * A text box with its send button, and where what you write goes. `value` and `onChange(text)` hold the text; `onSubmit()` sends it, from
 * the button or ⌘↩ (Ctrl+Enter). `label` names the box for a screen reader. With more than one of `modes` ({ value, label, icon }) a menu
 * beside the button chooses one (`mode`, `onModeChange`). `busy` holds the button while it is being sent; `textareaRef` reaches the box.
 */
export function Composer({ value, onChange, onSubmit, label, placeholder, submitLabel = 'Send', modes = [], mode, onModeChange, busy = false, disabled = false, textareaRef, className, ...props }) {
  const chosen = modes.find((item) => item.value === mode) ?? modes[0];
  const ready = Boolean(value.trim()) && !busy && !disabled;
  const send = (event) => {
    event.preventDefault();
    if (ready) onSubmit();
  };
  return (
    <form data-slot="composer" onSubmit={send} className={cn('rounded-lg border border-input bg-background shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50', className)} {...props}>
      <textarea ref={textareaRef} aria-label={label} placeholder={placeholder} value={value} disabled={disabled} rows={2}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => { if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) send(event); }}
        className="block field-sizing-content min-h-14 w-full resize-none bg-transparent px-3 pt-2.5 text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50" />
      <div className="flex items-center justify-end gap-1.5 p-1.5">
        {modes.length > 1 ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="sm" className="font-normal text-muted-foreground">{chosen?.label}<ChevronDown aria-hidden="true" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {modes.map((item) => <DropdownMenuItem key={item.value} onSelect={() => onModeChange?.(item.value)}>{item.icon}{item.label}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
        <Button type="submit" variant="outline" size="icon" className="size-8" aria-label={submitLabel} title={`${submitLabel} (⌘↩)`} disabled={!ready}><ArrowUp aria-hidden="true" /></Button>
      </div>
    </form>
  );
}

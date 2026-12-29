'use client';

import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Command as CommandPrimitive } from 'cmdk';
import { Check, ChevronDown, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { cn } from './cn.js';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './dropdown-menu.jsx';

/** A long list is cut to this many rows; typing narrows it to the rest. */
const SHOWN = 200;

const fieldClass = 'flex h-9 w-full min-w-0 items-center gap-2 rounded-md border border-input bg-transparent px-3 text-left text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0';
const rowClass = 'flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground [&>svg]:size-4 [&>svg]:shrink-0';

function matching(options, query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return options;
  return options.filter((option) => {
    const text = [option.label, option.description, option.keywords].join(' ').toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

/**
 * A select whose options can carry a logo, a color dot or an icon, and a `description` (beside the label; under it in a searched list). It looks like a form field and
 * works from the keyboard (arrows, type to jump, Enter, Escape). `options` is [{ value, label, triggerLabel?, description?, keywords?, icon?, disabled? }],
 * where `triggerLabel` is what the closed select says when it is chosen, if not its label ("Me" for "Me (rob)"), and `icon` is any element (`SourceLogo`, `ColorDot`, `Avatar`, a lucide icon). Use it where a plain <select> would drop that.
 *
 *   searchable     a search box over the list, for a long one. The next four give it one too.
 *   multiple       `value` is an array and choosing a row ticks or unticks it, with the list left open. The closed select says the one
 *                  chosen, else `summary(value)` ("3 selected" by default).
 *   onCreate       offers what is typed as a row of its own (`createLabel(text)`), for a list that is not all there is.
 *   loading        the options are still on the way. Load them when `onOpenChange(true)` says the list has opened.
 *   defaultOpen    the list is open as soon as the select appears (a filter just added from `FilterMenu`).
 *   footer         anything under the list (what could not be read, a Refresh button).
 *
 * In a form, `name` sends the choice (one field each with `multiple`) and `required` marks the field.
 */
export default function RichSelect({
  value, onValueChange, options, placeholder = 'Choose…', disabled = false, id, 'aria-label': ariaLabel, className, compactValue,
  multiple = false, searchable = false, onCreate, createLabel = (text) => `Add “${text}”`, loading, footer, onOpenChange,
  summary = (chosen) => `${chosen.length} selected`, searchPlaceholder = 'Search…', emptyMessage, name, required = false, defaultOpen = false,
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [query, setQuery] = useState('');
  const chosen = multiple ? (value ?? []) : [];
  const isChosen = (option) => (multiple ? chosen.includes(option.value) : option.value === value);
  const selected = multiple ? (chosen.length === 1 ? options.find(isChosen) || null : null) : options.find(isChosen) || null;
  // In a row of filters: while `compactValue` (no filter) is chosen the select is just its icon, and opens into its value once another is.
  const compact = compactValue !== undefined && value === compactValue && Boolean(selected?.icon);
  const text = selected ? (selected.triggerLabel ?? selected.label) : chosen.length ? summary(chosen) : null;
  const panel = multiple || searchable || Boolean(onCreate) || loading !== undefined || Boolean(footer);

  const trigger = (
    <button type="button" id={id} aria-label={ariaLabel} aria-haspopup="listbox" role={panel ? 'combobox' : undefined}
      aria-expanded={panel ? open : undefined} aria-required={required || undefined} disabled={disabled}
      title={compact ? ariaLabel : undefined}
      className={cn(fieldClass, className, compact && 'w-auto px-2.5 sm:w-auto')}>
      {selected?.icon}
      {compact ? null : <span className={cn('min-w-0 flex-1 truncate', text === null && 'text-muted-foreground')}>{text ?? placeholder}</span>}
      {selected?.description && !compact ? <span className="shrink-0 text-xs text-muted-foreground">{selected.description}</span> : null}
      {compact ? null : <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
    </button>
  );
  const fields = name ? (multiple ? chosen : [value ?? '']).map((each) => <input key={each} type="hidden" name={name} value={each} />) : null;

  const row = (option) => (
    <>
      {option.icon}
      {panel ? (
        <span className="min-w-0 flex-1">
          <span className="block truncate">{option.label}</span>
          {option.description ? <span className="block truncate text-xs text-muted-foreground">{option.description}</span> : null}
        </span>
      ) : <span className="min-w-0 flex-1 truncate">{option.label}</span>}
      {!panel && option.description ? <span className="shrink-0 text-xs text-muted-foreground">{option.description}</span> : null}
      <Check className={cn('size-4 shrink-0', isChosen(option) ? 'opacity-100' : 'opacity-0')} aria-hidden="true" />
    </>
  );

  if (!panel) {
    return (
      <>
        <DropdownMenu defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
          <DropdownMenuTrigger asChild disabled={disabled}>{trigger}</DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-(--radix-dropdown-menu-trigger-width) min-w-56">
            {options.length === 0 ? <div className="px-2 py-1.5 text-sm text-muted-foreground">Nothing to choose</div> : null}
            {options.map((option) => (
              <DropdownMenuItem key={option.value} disabled={option.disabled} onSelect={() => onValueChange(option.value)} role="option" aria-selected={option.value === value}>
                {row(option)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        {fields}
      </>
    );
  }

  function change(next) {
    setOpen(next);
    if (!next) setQuery('');
    onOpenChange?.(next);
  }

  function choose(option) {
    if (multiple) {
      onValueChange(chosen.includes(option.value) ? chosen.filter((each) => each !== option.value) : [...chosen, option.value]);
      return;
    }
    onValueChange(option.value);
    change(false);
  }

  const shown = matching(options, query).slice(0, SHOWN);
  const typed = query.trim();
  const creatable = onCreate && typed && !options.some((option) => String(option.label).toLowerCase() === typed.toLowerCase());

  function create() {
    onCreate(typed);
    setQuery('');
    if (!multiple) change(false);
  }

  return (
    <>
      <PopoverPrimitive.Root open={open} onOpenChange={change} modal>
        <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content align="start" sideOffset={4} data-slot="rich-select-content"
            className="z-50 w-(--radix-popover-trigger-width) min-w-56 overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-md inset-shadow-[0_1px_0_0_var(--edge-highlight)]">
            <CommandPrimitive shouldFilter={false} label={ariaLabel || searchPlaceholder}>
              <div className="flex items-center gap-2 border-b border-divider px-3">
                <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <CommandPrimitive.Input value={query} onValueChange={setQuery} placeholder={searchPlaceholder}
                  className="h-9 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
              </div>
              <CommandPrimitive.List aria-multiselectable={multiple || undefined} className="max-h-72 overflow-y-auto overflow-x-hidden p-1">
                {shown.map((option) => (
                  <CommandPrimitive.Item key={option.value} value={`option-${option.value}`} disabled={option.disabled} onSelect={() => choose(option)}
                    className={rowClass} data-checked={isChosen(option) || undefined}>
                    {row(option)}
                  </CommandPrimitive.Item>
                ))}
                {creatable ? (
                  <CommandPrimitive.Item value="create" onSelect={create} className={rowClass}>
                    <Plus aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">{createLabel(typed)}</span>
                  </CommandPrimitive.Item>
                ) : null}
                {loading ? <div className="px-2 py-1.5 text-sm text-muted-foreground" role="status">Loading…</div> : null}
                {!loading && !shown.length && !creatable ? <div className="px-2 py-1.5 text-sm text-muted-foreground">{emptyMessage ?? (options.length ? 'No matches' : 'Nothing to choose')}</div> : null}
              </CommandPrimitive.List>
              {multiple && chosen.length ? (
                <button type="button" className="w-full border-t border-divider px-3 py-1.5 text-left text-xs text-muted-foreground outline-none hover:bg-hover focus-visible:bg-hover" onClick={() => onValueChange([])}>Clear selection</button>
              ) : null}
              {footer ? <div className="border-t border-divider px-3 py-1.5 text-xs text-muted-foreground">{footer}</div> : null}
            </CommandPrimitive>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
      {fields}
    </>
  );
}

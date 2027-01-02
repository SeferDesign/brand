// The search and command palette of every Sefer Design Co. web app: ⌘K (or Ctrl-K), opened from a search box in the sidebar. The app gives
// it the groups to show for what is typed; it draws them, moves through them with the arrows and hands back the one chosen.
// Web only: an Apple app's launcher is its own (docs/controls.md).
'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Command as CommandPrimitive } from 'cmdk';
import { Search } from 'lucide-react';
import { createContext, Fragment, useContext, useEffect, useRef, useState } from 'react';
import { cn } from './cn.js';
import { Kbd } from './kbd.jsx';
import { SidebarContext } from './sidebar.jsx';
import { Skeleton } from './skeleton.jsx';

const PaletteContext = createContext(null);

function Message({ children }) {
  return <div className="px-4 py-6 text-center text-sm text-muted-foreground" role="status">{children}</div>;
}

function Item({ item, onSelect }) {
  const Icon = item.icon;
  return (
    <CommandPrimitive.Item value={String(item.key)} disabled={item.disabled} onSelect={() => onSelect(item)}
      className="relative flex cursor-default items-center gap-2 rounded-lg px-2 py-1.5 text-sm outline-none select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-[selected=true]:bg-muted data-[selected=true]:text-foreground">
      {Icon ? <Icon className={cn('size-4 shrink-0 text-muted-foreground', item.iconClassName)} aria-hidden="true" /> : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate">{item.label}</span>
        {item.description ? <span className="block truncate text-xs text-muted-foreground">{item.description}</span> : null}
      </span>
      {item.detail ? <span className="min-w-0 max-w-[55%] truncate text-xs text-muted-foreground">{item.detail}</span> : null}
    </CommandPrimitive.Item>
  );
}

/**
 * Wraps the app's shell and holds the palette. Put a `CommandPaletteTrigger` in the sidebar's header.
 *
 *   groups      [{ heading, items: [{ key, label, description?, detail?, icon?, iconClassName?, disabled?, ... }] }], already filtered for
 *               `query`. `key` is unique across the groups. An item may carry anything else the app needs (`href`, `action`).
 *   onSelect    the chosen item, after the palette has closed.
 *   query, onQueryChange   the text typed; emptied when the palette closes.
 *   onOpenChange           told when it opens or closes, to read what it lists.
 *   loading     shows placeholders under the groups while results are on the way.
 *   error       a line under the groups when a search failed.
 *   emptyMessage   shown when there is nothing to list.
 */
export function CommandPalette({
  groups = [], onSelect, query: typed, onQueryChange, open: controlled, onOpenChange, loading = false, error, emptyMessage = 'Nothing found.',
  placeholder = 'Search…', title = 'Search', description = 'Type to search, use the up and down arrows to move and Enter to choose.', children,
}) {
  const sidebar = useContext(SidebarContext);
  const [ownOpen, setOwnOpen] = useState(false);
  const [ownQuery, setOwnQuery] = useState('');
  const open = controlled ?? ownOpen;
  const query = typed ?? ownQuery;

  function setQuery(value) {
    setOwnQuery(value);
    onQueryChange?.(value);
  }

  function setOpen(value) {
    setOwnOpen(value);
    onOpenChange?.(value);
    if (!value) setQuery('');
  }

  const latest = useRef();
  latest.current = () => setOpen(!open);
  useEffect(() => {
    function onKeyDown(event) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      latest.current();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  function select(item) {
    setOpen(false);
    // Chosen from the drawer's search box on a narrow screen: the drawer goes too.
    sidebar?.setOpenMobile(false);
    onSelect?.(item);
  }

  const shown = groups.filter((group) => group.items.length > 0);

  return (
    <PaletteContext.Provider value={{ openPalette: () => setOpen(true), title }}>
      {children}
      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-scrim/50 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=open]:animate-in" />
          <DialogPrimitive.Content data-slot="command-palette" className="fixed left-1/2 top-[12vh] z-[60] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-(--radius-sheet) border bg-popover text-popover-foreground shadow-2xl inset-shadow-[0_1px_0_0_var(--edge-highlight)] outline-none">
            <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">{description}</DialogPrimitive.Description>
            <CommandPrimitive label={title} shouldFilter={false} loop className="flex w-full flex-col overflow-hidden">
              <div className="p-1 pb-0">
                <div className="flex h-9 items-center gap-2 rounded-lg border border-input/30 bg-input/30 px-2">
                  <Search className="size-4 shrink-0 opacity-50" aria-hidden="true" />
                  <CommandPrimitive.Input value={query} onValueChange={setQuery} placeholder={placeholder} aria-keyshortcuts="Meta+K Control+K"
                    className="h-full w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
                </div>
              </div>
              <CommandPrimitive.List label="Results" className="max-h-[min(60vh,26rem)] scroll-py-1 overflow-x-hidden overflow-y-auto p-1 outline-none">
                {shown.map((group, index) => (
                  <Fragment key={group.key ?? group.heading}>
                    {index > 0 ? <CommandPrimitive.Separator className="-mx-1 my-1 h-px bg-border" /> : null}
                    <CommandPrimitive.Group heading={group.heading} className="overflow-hidden p-1 text-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground">
                      {group.items.map((item) => <Item key={item.key} item={item} onSelect={select} />)}
                    </CommandPrimitive.Group>
                  </Fragment>
                ))}
                {loading ? (
                  <div className="space-y-2 p-3" role="status" aria-label="Searching">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-4/5" />
                    <Skeleton className="h-10 w-3/5" />
                  </div>
                ) : error ? <Message>{error}</Message> : !shown.length ? <Message>{emptyMessage}</Message> : null}
              </CommandPrimitive.List>
            </CommandPrimitive>
            <div data-keyboard-hint="" className="flex items-center justify-between border-t px-3 py-2 text-xs text-muted-foreground">
              <span>Use arrows to navigate and Enter to open</span>
              <span className="flex items-center gap-1"><Kbd aria-hidden="true">Esc</Kbd><span>to close</span></span>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </PaletteContext.Provider>
  );
}

/** The search box that opens the palette. In a sidebar folded down to its icons it is just the icon. */
export function CommandPaletteTrigger({ label = 'Search…', className }) {
  const palette = useContext(PaletteContext);
  const sidebar = useContext(SidebarContext);
  if (!palette) throw new Error('CommandPaletteTrigger must be used within a CommandPalette.');
  const compact = sidebar?.state === 'collapsed' && !sidebar.isMobile;
  return (
    <button type="button" data-slot="command-palette-trigger" onClick={palette.openPalette} aria-label={palette.title} title={compact ? palette.title : undefined} aria-keyshortcuts="Meta+K Control+K"
      className={cn(compact
        ? 'flex size-8 shrink-0 items-center justify-center rounded-md text-sidebar-foreground outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-ring'
        : 'flex h-9 w-full min-w-0 items-center gap-2 rounded-md border border-border bg-background px-3 text-left text-sm text-muted-foreground shadow-sm outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring', className)}>
      <Search className="size-4 shrink-0" aria-hidden="true" />
      {compact ? null : (
        <>
          <span className="min-w-0 flex-1 truncate">{label}</span>
          <Kbd aria-hidden="true">⌘K</Kbd>
        </>
      )}
    </button>
  );
}

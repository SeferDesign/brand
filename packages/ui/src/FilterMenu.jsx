'use client';

import { Check, ListFilter } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroups, DropdownMenuItem, DropdownMenuTrigger } from './dropdown-menu.jsx';
import { Chip } from './layout.jsx';
import RichSelect from './RichSelect.jsx';

/**
 * The filters of a `FilterBar` behind one button: a filter shows as its own select only once it is set (or while it is being chosen), so an
 * unused row is one "Filter" button rather than a row of icons. It goes in a GET form and submits it on every choice, so give the bar
 * `submit={null}`. A filter at its `empty` value sends nothing.
 *
 *   filters  [{ name, label, icon, value, empty = '', always, options }], `options` as `RichSelect` takes them. `always` keeps one showing
 *            (a state), with no entry in the menu.
 *   toggles  [{ name, label, icon, checked }], sent as `name=true`; a chip with a remove button while on.
 */
export default function FilterMenu({ filters = [], toggles = [], label = 'Filter' }) {
  const [values, setValues] = useState(() => Object.fromEntries(filters.map((filter) => [filter.name, filter.value ?? filter.empty ?? ''])));
  const [on, setOn] = useState(() => Object.fromEntries(toggles.map((toggle) => [toggle.name, Boolean(toggle.checked)])));
  const [adding, setAdding] = useState(null);
  const [changes, setChanges] = useState(0);
  const root = useRef(null);
  const chose = useRef(false);

  // After the render that puts the new choice in the form's fields.
  useEffect(() => {
    if (changes) root.current?.closest('form')?.requestSubmit();
  }, [changes]);

  const isSet = (filter) => values[filter.name] !== (filter.empty ?? '');
  const unset = filters.filter((filter) => !filter.always && !isSet(filter) && adding !== filter.name);
  const change = () => setChanges((count) => count + 1);
  const toggle = (name) => { setOn((now) => ({ ...now, [name]: !now[name] })); change(); };

  return (
    <div ref={root} className="contents">
      {filters.filter((filter) => filter.always || isSet(filter) || adding === filter.name).map((filter) => (
        <RichSelect
          key={filter.name}
          value={values[filter.name]}
          options={filter.options}
          aria-label={filter.label}
          className="w-auto max-w-full"
          searchable={!filter.always}
          defaultOpen={adding === filter.name}
          onOpenChange={(open) => { if (!open) setAdding(null); }}
          onValueChange={(value) => { setValues((now) => ({ ...now, [filter.name]: value })); change(); }}
        />
      ))}
      {toggles.filter((item) => on[item.name]).map((item) => (
        <Chip key={item.name} icon={item.icon} onRemove={() => toggle(item.name)} className="h-9 text-sm">{item.label}</Chip>
      ))}
      {filters.filter(isSet).map((filter) => <input key={filter.name} type="hidden" name={filter.name} value={values[filter.name]} />)}
      {toggles.filter((item) => on[item.name]).map((item) => <input key={item.name} type="hidden" name={item.name} value="true" />)}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" className="inline-flex h-9 items-center gap-2 rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>svg]:size-4 [&>svg]:text-muted-foreground">
            <ListFilter aria-hidden="true" />{label}
          </button>
        </DropdownMenuTrigger>
        {/* A filter just picked opens its list: the menu must not take the focus back and close it. */}
        <DropdownMenuContent align="end" className="min-w-48" onCloseAutoFocus={(event) => { if (chose.current) event.preventDefault(); chose.current = false; }}>
          <DropdownMenuGroups groups={[
            unset.map((filter) => (
              <DropdownMenuItem key={filter.name} onSelect={() => { chose.current = true; setAdding(filter.name); }}>{filter.icon}{filter.label}</DropdownMenuItem>
            )),
            toggles.map((item) => (
              <DropdownMenuItem key={item.name} role="menuitemcheckbox" aria-checked={on[item.name]} onSelect={() => toggle(item.name)}>
                {item.icon}{item.label}
                <Check className={`ml-auto ${on[item.name] ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true" />
              </DropdownMenuItem>
            )),
          ]} />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

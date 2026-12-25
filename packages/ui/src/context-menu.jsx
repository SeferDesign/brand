// A row's right-click menu: the same brand menu as a dropdown's, opened where the pointer is. The Menu key and Shift+F10 open it too.
// Apple's apps have `.contextMenu` already.
'use client';

import { cloneElement, useState } from 'react';
import { createPortal } from 'react-dom';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroups, DropdownMenuTrigger } from './dropdown-menu.jsx';

/**
 * Gives `children` (one element that takes `onContextMenu`: a row, a card) a right-click menu. `groups` are as `DropdownMenuGroups`
 * takes them, or a function that returns them, called when the menu opens. With nothing in them, the browser's own menu shows.
 */
function ContextMenu({ groups, children }) {
  const [at, setAt] = useState(null);

  function open(event) {
    children.props.onContextMenu?.(event);
    if (event.defaultPrevented || event.shiftKey && event.clientX) return;
    const list = typeof groups === 'function' ? groups() : groups;
    if (!list?.flat().some(Boolean)) return;
    event.preventDefault();
    // From the keyboard there is no pointer: the menu opens on the element.
    const box = event.currentTarget.getBoundingClientRect();
    const pointer = event.clientX || event.clientY;
    setAt({ list, x: pointer ? event.clientX : box.left + 16, y: pointer ? event.clientY : box.bottom, from: event.currentTarget.ownerDocument.activeElement });
  }

  return (
    <>
      {cloneElement(children, { onContextMenu: open })}
      {at ? createPortal(
        <DropdownMenu open modal={false} onOpenChange={(next) => { if (!next) setAt(null); }}>
          <DropdownMenuTrigger aria-hidden="true" tabIndex={-1} style={{ position: 'fixed', left: at.x, top: at.y, width: 0, height: 0, padding: 0, border: 0 }} />
          <DropdownMenuContent align="start" sideOffset={0} onCloseAutoFocus={(event) => { event.preventDefault(); at.from?.focus?.(); }}>
            <DropdownMenuGroups groups={at.list} />
          </DropdownMenuContent>
        </DropdownMenu>,
        document.body
      ) : null}
    </>
  );
}

export { ContextMenu };

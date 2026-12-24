/** The three dots at the end of a row, and the menu of things to do that they open. */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface MenuAction {
  label: string;
  onChoose: () => void;
}

interface RowMenuProps {
  /** What the menu is for, by name. */
  name: string;
  actions: MenuAction[];
}

export function RowMenu({ name, actions }: RowMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    // On the last row the menu can reach past the bottom of the window.
    menu.current?.scrollIntoView({ block: 'nearest' });
    menu.current?.querySelector('button')?.focus();

    function handlePress(event: PointerEvent) {
      if (!wrapper.current?.contains(event.target as Node)) setIsOpen(false);
    }
    document.addEventListener('pointerdown', handlePress);
    return () => document.removeEventListener('pointerdown', handlePress);
  }, [isOpen]);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Tab') setIsOpen(false);
    if (event.key === 'Escape') {
      setIsOpen(false);
      dots.current?.focus();
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault(); // Otherwise the page scrolls too.
      moveFocus(event.key === 'ArrowDown' ? 1 : -1);
    }
  }

  /** Goes to the next or previous action, and from the last one round to the first. */
  function moveFocus(step: 1 | -1) {
    const buttons = [...(menu.current?.querySelectorAll('button') ?? [])];
    const focused = buttons.findIndex((button) => button === document.activeElement);
    buttons.at((focused + step) % buttons.length)?.focus();
  }

  return (
    <div className="row-menu" ref={wrapper}>
      <button
        ref={dots}
        type="button"
        className="button button--quiet row-menu__dots"
        aria-label={`Options for ${name}`}
        title="Options"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
          <circle cx="10" cy="4" r="1.7" />
          <circle cx="10" cy="10" r="1.7" />
          <circle cx="10" cy="16" r="1.7" />
        </svg>
      </button>
      {isOpen && (
        <div
          ref={menu}
          className="row-menu__list"
          role="menu"
          aria-label={`Options for ${name}`}
          onKeyDown={handleKeyDown}
        >
          {actions.map(({ label, onChoose }) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className="row-menu__action"
              onClick={() => {
                setIsOpen(false);
                onChoose();
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

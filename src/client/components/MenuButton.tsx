/** A button that opens a small menu of things to do. */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface MenuAction {
  label: string;
  /** Only for an action that switches something on and off. Shows a tick while it is on. */
  isOn?: boolean;
  onChoose: () => void;
}

interface MenuButtonProps {
  /** What the menu is for, read out by screen readers. */
  label: string;
  /** Shown when the mouse rests on the button. Only needed if the button has no words. */
  title?: string;
  /** The look of the button, such as `button--quiet`. */
  className: string;
  actions: MenuAction[];
  /** What is on the button: words or a drawing. */
  children: ReactNode;
}

export function MenuButton({ label, title, className, actions, children }: MenuButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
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
      button.current?.focus();
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault(); // Otherwise the page scrolls too.
      moveFocus(event.key === 'ArrowDown' ? 1 : -1);
    }
  }

  /** Goes to the next or previous action, and from the last one round to the first. */
  function moveFocus(step: 1 | -1) {
    const buttons = [...(menu.current?.querySelectorAll('button') ?? [])];
    const focused = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons.at((focused + step) % buttons.length)?.focus();
  }

  return (
    <div className="menu" ref={wrapper}>
      <button
        ref={button}
        type="button"
        className={`button ${className}`}
        aria-label={label}
        title={title}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {children}
      </button>
      {isOpen && (
        <div
          ref={menu}
          className="menu__list"
          role="menu"
          aria-label={label}
          onKeyDown={handleKeyDown}
        >
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              role={action.isOn === undefined ? 'menuitem' : 'menuitemcheckbox'}
              aria-checked={action.isOn}
              tabIndex={-1}
              className="menu__action"
              onClick={() => {
                setIsOpen(false);
                action.onChoose();
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** The Areas button on an open map, and its menu: show, edit, or drop a pin. */
import { MenuButton } from './MenuButton';

interface AreasMenuProps {
  areasShown: boolean;
  onToggleShown: () => void;
  onEdit: () => void;
  onDropPin: () => void;
}

export function AreasMenu({ areasShown, onToggleShown, onEdit, onDropPin }: AreasMenuProps) {
  return (
    <MenuButton
      label="Areas"
      className="button--secondary button--with-arrow"
      actions={[
        { label: 'Show areas', isOn: areasShown, onChoose: onToggleShown },
        { label: 'Draw and edit areas', onChoose: onEdit },
        { label: 'Drop a pin', onChoose: onDropPin },
      ]}
    >
      Areas
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
        <path d="M2.5 4.5 6 8l3.5-3.5" />
      </svg>
    </MenuButton>
  );
}

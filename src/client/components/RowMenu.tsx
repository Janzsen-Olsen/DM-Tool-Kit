/** The three dots at the end of a row, which open a menu of things to do with it. */
import { MenuButton, type MenuAction } from './MenuButton';

interface RowMenuProps {
  /** The name of the map or folder in the row. */
  name: string;
  actions: MenuAction[];
}

export function RowMenu({ name, actions }: RowMenuProps) {
  return (
    <div className="row-menu">
      <MenuButton
        label={`Options for ${name}`}
        title="Options"
        className="button--quiet button--icon"
        actions={actions}
      >
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
          <circle cx="10" cy="4" r="1.7" />
          <circle cx="10" cy="10" r="1.7" />
          <circle cx="10" cy="16" r="1.7" />
        </svg>
      </MenuButton>
    </div>
  );
}

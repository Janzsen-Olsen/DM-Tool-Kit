/**
 * How a folder looks, in the same square space as a map's preview: the folder drawing, or
 * the DM's own picture. The folder's color fills the drawing, or frames the picture.
 */
import type { CSSProperties } from 'react';
import { pinImageUrl } from '../../shared/api';
import type { Folder } from '../../shared/folders';

type FolderIconProps = Partial<Pick<Folder, 'color' | 'image'>>;

export function FolderIcon({ color, image }: FolderIconProps) {
  // Without a color of its own, library.css gives it the app's accent color.
  const style = color ? ({ '--folder-color': color } as CSSProperties) : undefined;

  if (image) {
    const frame = color ? 'folder-picture folder-picture--framed' : 'folder-picture';
    return (
      <span className={`map-thumbnail ${frame}`} style={style}>
        <img src={pinImageUrl(image)} alt="" />
      </span>
    );
  }

  return (
    <span className="map-thumbnail folder-drawing" style={style}>
      <svg viewBox="0 0 24 24" width="50%" aria-hidden="true">
        <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l2.2 2.5h8.2A1.5 1.5 0 0 1 21 9v8.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
      </svg>
    </span>
  );
}

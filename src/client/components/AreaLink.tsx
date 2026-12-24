/** The part of an area's card that says which map it opens, with a button to change it. */
import type { MapFile } from '../../shared/map';

interface AreaLinkProps {
  /** The id of the map the area opens, if any. */
  opens: string | undefined;
  /** Every map in the campaign, or undefined while the list is loading. */
  allMaps: MapFile[] | undefined;
  onOpenMap: (mapId: string) => void;
  onChange: () => void;
}

export function AreaLink({ opens, allMaps, onOpenMap, onChange }: AreaLinkProps) {
  if (!opens) {
    return (
      <button type="button" className="button button--secondary" onClick={onChange}>
        Link to a map
      </button>
    );
  }

  const linkedMap = allMaps?.find((map) => map.id === opens);
  const isMissing = allMaps !== undefined && !linkedMap;

  return (
    <div className="area-link">
      {isMissing ? (
        <p className="tool-card__error">The map this opened is no longer in the campaign.</p>
      ) : (
        <button type="button" className="button area-link__open" onClick={() => onOpenMap(opens)}>
          Open {linkedMap?.title ?? 'map'}
        </button>
      )}
      <button type="button" className="button button--quiet" onClick={onChange}>
        Change link
      </button>
    </div>
  );
}

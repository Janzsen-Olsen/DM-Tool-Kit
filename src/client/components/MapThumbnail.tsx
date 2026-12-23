/**
 * A small square preview of a map, cropped to its middle.
 *
 * It reuses the map's zoom level 0 tile. The map sits in that tile's top left corner
 * with empty space around it, so the tile is enlarged and shifted to hide the space.
 */
import { tileUrl } from '../../shared/api';
import { fullSizeZoom, TILE_SIZE, type MapFile } from '../../shared/map';

export function MapThumbnail({ map }: { map: MapFile }) {
  const shortestSide = Math.min(map.width, map.height);
  /** How much of the map the level 0 tile spans, in full-size pixels. */
  const tileSpan = TILE_SIZE * 2 ** fullSizeZoom(map);
  /** A length in full-size pixels, as a share of the preview's own width. */
  const share = (pixels: number) => `${(pixels / shortestSide) * 100}%`;

  return (
    <span className="map-thumbnail">
      <img
        src={tileUrl(map.id, 0, 0, 0)}
        alt=""
        style={{
          width: share(tileSpan),
          left: share((shortestSide - map.width) / 2),
          top: share((shortestSide - map.height) / 2),
        }}
      />
    </span>
  );
}

/** Shown while the DM traces an outline: what to do, and buttons to undo or finish. */
import { MIN_OUTLINE_POINTS } from '../../shared/map';

interface DrawingCardProps {
  pointCount: number;
  onUndo: () => void;
  onFinish: () => void;
  onCancel: () => void;
}

export function DrawingCard({ pointCount, onUndo, onFinish, onCancel }: DrawingCardProps) {
  const canFinish = pointCount >= MIN_OUTLINE_POINTS;

  return (
    <section className="tool-card" aria-label="Drawing an area">
      <p className="tool-card__title">Drawing an area</p>
      <p className="tool-card__text" role="status">
        {canFinish
          ? 'Keep clicking along the border. To finish, click the first point or choose Finish.'
          : 'Click along the border to trace it. You can still drag and zoom the map.'}
      </p>
      <div className="tool-card__buttons">
        <button type="button" className="button" disabled={!canFinish} onClick={onFinish}>
          Finish
        </button>
        <button
          type="button"
          className="button button--quiet"
          disabled={pointCount === 0}
          onClick={onUndo}
        >
          Undo point
        </button>
        <button type="button" className="button button--quiet" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </section>
  );
}

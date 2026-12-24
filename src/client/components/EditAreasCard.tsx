/** Shown while the DM is editing areas: how to change one, and buttons to add more. */
interface EditAreasCardProps {
  onDrawArea: () => void;
  onDropPin: () => void;
  onDone: () => void;
}

export function EditAreasCard({ onDrawArea, onDropPin, onDone }: EditAreasCardProps) {
  return (
    <section className="tool-card" aria-label="Editing areas">
      <p className="tool-card__title">Editing areas</p>
      <p className="tool-card__text">Click an area or pin to change it, or add a new one.</p>
      <div className="tool-card__buttons">
        <button type="button" className="button" onClick={onDrawArea}>
          Draw area
        </button>
        <button type="button" className="button" onClick={onDropPin}>
          Drop pin
        </button>
        <button type="button" className="button button--quiet" onClick={onDone}>
          Done
        </button>
      </div>
    </section>
  );
}

/** Shown while the DM is choosing where a new pin goes. */
export function PlacePinCard({ onCancel }: { onCancel: () => void }) {
  return (
    <section className="tool-card" aria-label="Dropping a pin">
      <p className="tool-card__title">Dropping a pin</p>
      <p className="tool-card__text" role="status">
        Click the spot to mark. You can still drag and zoom the map.
      </p>
      <div className="tool-card__buttons">
        <button type="button" className="button button--quiet" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </section>
  );
}

/** Tells the DM how to get around in show mode, then fades away by itself. */
export function ShowHint() {
  return (
    <p className="show-hint" role="status">
      Right-click to go back up a map · Esc to finish
    </p>
  );
}

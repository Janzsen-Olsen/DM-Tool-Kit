/** A row of colors to choose from: the standard one, some that suit the app, or any other. */
import { useEffect, useRef, useState } from 'react';
import type { ApiError } from '../../shared/api';

const SUGGESTED_COLORS = [
  { name: 'Red', color: '#c8645a' },
  { name: 'Orange', color: '#d9854a' },
  { name: 'Green', color: '#7fa35f' },
  { name: 'Teal', color: '#4f9e97' },
  { name: 'Blue', color: '#5f8fc9' },
  { name: 'Purple', color: '#9277c4' },
  { name: 'Pink', color: '#c478a0' },
  { name: 'Grey', color: '#8e959f' },
];

interface ColorPickerProps {
  /** The color now, such as `#c8645a`, or `null` for the standard one. */
  current: string | null;
  /** Saves the choice. */
  onChoose: (color: string | null) => Promise<void>;
}

export function ColorPicker({ current, onChoose }: ColorPickerProps) {
  const [errorMessage, setErrorMessage] = useState<string>();
  const isOwnColor = current !== null && !SUGGESTED_COLORS.some(({ color }) => color === current);

  async function choose(color: string | null) {
    setErrorMessage(undefined);
    try {
      await onChoose(color);
    } catch (error) {
      setErrorMessage((error as ApiError).message);
    }
  }

  return (
    <>
      <p className="tool-card__title">Choose a color</p>
      <div className="color-list" role="group" aria-label="Colors">
        <button
          type="button"
          className="color-list__choice"
          aria-label="Standard color"
          title="Standard color"
          aria-pressed={current === null}
          onClick={() => void choose(null)}
        />
        {SUGGESTED_COLORS.map(({ name, color }) => (
          <button
            key={color}
            type="button"
            className="color-list__choice"
            style={{ background: color }}
            aria-label={name}
            title={name}
            aria-pressed={color === current}
            onClick={() => void choose(color)}
          />
        ))}
        <AnyColor
          key={current}
          current={current}
          isChosen={isOwnColor}
          onChoose={(color) => void choose(color)}
        />
      </div>
      {errorMessage && (
        <p className="tool-card__error" role="alert">
          {errorMessage}
        </p>
      )}
    </>
  );
}

interface AnyColorProps {
  current: string | null;
  isChosen: boolean;
  onChoose: (color: string) => void;
}

/** Opens the computer's own color window. */
function AnyColor({ current, isChosen, onChoose }: AnyColorProps) {
  const input = useRef<HTMLInputElement>(null);

  // React's onChange runs for every color the mouse passes over. The browser's own
  // "change" event waits until the DM has settled on one, so only that one is saved.
  useEffect(() => {
    const element = input.current;
    if (!element) return;
    const handleChange = () => onChoose(element.value);
    element.addEventListener('change', handleChange);
    return () => element.removeEventListener('change', handleChange);
  }, [onChoose]);

  return (
    <label className="color-list__any" data-chosen={isChosen}>
      <input ref={input} type="color" defaultValue={current ?? '#ffffff'} />
      Any color
    </label>
  );
}

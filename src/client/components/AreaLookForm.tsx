/** Lets the DM choose an area's color and how strong its shading is. Each choice is saved. */
import { useState } from 'react';
import type { ApiError } from '../../shared/api';
import type { AreaLook } from '../../shared/map';
import { STANDARD_SHADING } from '../area-outline';
import { useSettledChange } from '../settled-change';
import { ColorPicker } from './ColorPicker';

interface AreaLookFormProps {
  look: AreaLook;
  /** Shows a look on the map without saving it, while the slider is moving. */
  onPreview: (look: AreaLook) => void;
  /** Saves the parts of the look that are given. */
  onChange: (look: AreaLook) => Promise<void>;
  onBack: () => void;
}

export function AreaLookForm({ look, onPreview, onChange, onBack }: AreaLookFormProps) {
  const [percent, setPercent] = useState(Math.round((look.shading ?? STANDARD_SHADING) * 100));
  const [errorMessage, setErrorMessage] = useState<string>();

  async function saveShading(shading: number) {
    setErrorMessage(undefined);
    try {
      await onChange({ shading });
    } catch (error) {
      setErrorMessage((error as ApiError).message);
    }
  }

  const slider = useSettledChange((value) => void saveShading(Number(value) / 100));

  return (
    <>
      <ColorPicker
        current={look.color ?? null}
        onChoose={(color) => onChange({ color: color ?? undefined })}
      />
      <label className="shading">
        <span className="tool-card__title">Shading</span>
        <input
          ref={slider}
          type="range"
          min={0}
          max={100}
          value={percent}
          aria-valuetext={`${percent}% solid`}
          onChange={(event) => {
            setPercent(Number(event.target.value));
            onPreview({ shading: Number(event.target.value) / 100 });
          }}
        />
        <span className="shading__ends">
          <span>See-through</span>
          <span>Solid</span>
        </span>
      </label>
      {errorMessage && (
        <p className="tool-card__error" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="tool-card__buttons">
        <button type="button" className="button" onClick={onBack}>
          Back
        </button>
      </div>
    </>
  );
}

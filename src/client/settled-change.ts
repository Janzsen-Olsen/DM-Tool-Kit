/**
 * For color and slider inputs. React's onChange runs for every value the mouse passes
 * over. The browser's own "change" event waits until the DM has settled on one, so
 * listening to that saves only the final choice.
 */
import { useEffect, useEffectEvent, useRef, type RefObject } from 'react';

/** Put the ref it returns on the input. */
export function useSettledChange(
  onSettle: (value: string) => void,
): RefObject<HTMLInputElement | null> {
  const input = useRef<HTMLInputElement>(null);
  const handleSettle = useEffectEvent(onSettle);

  useEffect(() => {
    const element = input.current;
    if (!element) return;
    const handleChange = () => handleSettle(element.value);
    element.addEventListener('change', handleChange);
    return () => element.removeEventListener('change', handleChange);
  }, []);

  return input;
}

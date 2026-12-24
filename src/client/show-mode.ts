/**
 * Show mode: the open map fills the TV or projector with every control hidden.
 *
 * The browser's own fullscreen is the only record of whether show mode is on. Pressing
 * Esc always leaves fullscreen, so the two can never disagree. The whole page goes
 * fullscreen, not just the map, so opening another map does not end it.
 */
import { useEffect, useEffectEvent, useSyncExternalStore } from 'react';

/** False where the browser has no fullscreen, such as on an iPhone. */
export const canShow = document.fullscreenEnabled;

export function startShowing(): void {
  void document.documentElement.requestFullscreen();
}

/** Whether show mode is on. */
export function useIsShowing(): boolean {
  return useSyncExternalStore(watchFullscreen, () => document.fullscreenElement !== null);
}

function watchFullscreen(onChange: () => void): () => void {
  document.addEventListener('fullscreenchange', onChange);
  return () => document.removeEventListener('fullscreenchange', onChange);
}

/** While showing, a right-click or the Backspace key goes back up, as no links are on screen. */
export function useWayBackUp(isShowing: boolean, goUp: () => void): void {
  const handleGoUp = useEffectEvent(goUp);

  useEffect(() => {
    if (!isShowing) return;

    function handleRightClick(event: MouseEvent) {
      event.preventDefault(); // Keeps the browser's own menu off the TV.
      handleGoUp();
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Backspace') handleGoUp();
    }
    document.addEventListener('contextmenu', handleRightClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('contextmenu', handleRightClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isShowing]);
}

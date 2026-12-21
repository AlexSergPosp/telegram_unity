import { opponentFor } from './views.mjs';
import previews from './keeper-preview.generated.mjs';

// Only decoded images are painted. Network responses never change the active
// opponent directly, so a late catch-up download can't replace the next one.
const keepers = new Map();
const retryAt = new Map();

function warm(src, priority) {
  if (keepers.has(src) || performance.now() < retryAt.get(src)) return;
  const image = new Image();
  image.fetchPriority = priority;
  keepers.set(src,image);
  image.onerror = () => {
    retryAt.set(src,performance.now()+60000);
    if (keepers.get(src) === image) keepers.delete(src);
  };
  image.src = src;
}

export function keeperFrame(opponent, preview) {
  const full = keepers.get(opponent.src);
  return full?.complete && full.naturalWidth ? full : preview;
}

export function showKeeper(match, preview) {
  const {src} = opponentFor(match);
  preview.src = previews[src];
  if (document.readyState === 'complete') preloadKeepers(match);
}

export function preloadKeepers(match) {
  const {state,level} = match;
  if (match.onMap) return;
  warm(opponentFor(match).src,'auto');
  if (state.mode === 'boss') return;
  for (let step = 1; step <= 2; step++) {
    const goals = state.goals + step;
    if (goals >= 10) break;
    warm(opponentFor({level,state:{...state,goals,transition:null}}).src,'low');
  }
}

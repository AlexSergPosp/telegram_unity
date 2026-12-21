import { opponentFor } from './views.mjs';

const keepers = new Map();
export function preloadKeepers(match) {
  const {state,level} = match;
  if (match.onMap || state.mode === 'boss') return;
  for (let step = 1; step <= 2; step++) {
    const goals = state.goals + step;
    if (goals >= 10) break;
    const {src} = opponentFor({level,state:{...state,goals,transition:null}});
    if (keepers.has(src)) continue;
    const image = new Image();
    image.fetchPriority = 'low';
    image.src = src;
    keepers.set(src,image);
  }
}

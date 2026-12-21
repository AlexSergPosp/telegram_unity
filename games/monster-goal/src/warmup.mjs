// Warm the other keepers only after the first visible lineup is ready.
const keepers = new Map();
export function preloadKeepers(opponents) {
  for (const {src} of opponents) {
    if (keepers.has(src)) continue;
    const image = new Image();
    image.fetchPriority = 'low';
    image.src = src;
    keepers.set(src,image);
  }
}

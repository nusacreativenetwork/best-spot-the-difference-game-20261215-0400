// Six hunts across four hand-painted scenes. Later hunts reuse a scene
// in a new light with more, subtler differences and a tighter clock.

import { paintHarbor, HARBOR_DIFFS } from './scene-harbor.js';
import { paintMarket, MARKET_DIFFS } from './scene-market.js';
import { paintCabin, CABIN_DIFFS } from './scene-cabin.js';
import { paintReef, REEF_DIFFS } from './scene-reef.js';

export const PANEL_W = 584;
export const PANEL_H = 522;

export const LEVELS = [
  {
    name: 'Mirror Harbor', sub: 'Dawn at the pier', time: 150, hints: 3,
    paint: (ctx, changed) => paintHarbor(ctx, PANEL_W, PANEL_H, changed, false),
    diffs: HARBOR_DIFFS.slice(0, 7),
  },
  {
    name: 'Lantern Market', sub: 'Night stalls & spice', time: 160, hints: 3,
    paint: (ctx, changed) => paintMarket(ctx, PANEL_W, PANEL_H, changed, false),
    diffs: MARKET_DIFFS.slice(0, 8),
  },
  {
    name: 'Pine Cabin', sub: 'First snow', time: 160, hints: 3,
    paint: (ctx, changed) => paintCabin(ctx, PANEL_W, PANEL_H, changed),
    diffs: CABIN_DIFFS.slice(0, 8),
  },
  {
    name: 'Coral Reef', sub: 'Under the light rays', time: 170, hints: 3,
    paint: (ctx, changed) => paintReef(ctx, PANEL_W, PANEL_H, changed),
    diffs: REEF_DIFFS.slice(0, 9),
  },
  {
    name: 'Harbor at Dusk', sub: 'The same pier, new light', time: 170, hints: 2,
    paint: (ctx, changed) => paintHarbor(ctx, PANEL_W, PANEL_H, changed, true),
    diffs: HARBOR_DIFFS.slice(2, 12),
  },
  {
    name: 'Festival Market', sub: 'Bunting & the full hunt', time: 180, hints: 2,
    paint: (ctx, changed) => paintMarket(ctx, PANEL_W, PANEL_H, changed, true),
    diffs: MARKET_DIFFS.slice(2, 12),
  },
];

export function starsFor(found, total, secondsLeft, mistakes) {
  if (found < total) return 0;
  if (mistakes === 0 && secondsLeft > 45) return 3;
  if (mistakes <= 2 && secondsLeft > 15) return 2;
  return 1;
}

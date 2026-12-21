import { ZONES, zoneStats } from './league.mjs';

export const POWER_TAPS = 6;
const zoneNumber = zone => Number.isInteger(zone) ? Math.max(1, Math.min(ZONES, zone)) : 1;
export const cornerWindow = zone => Math.max(1.5, 2.8 - (zoneNumber(zone) - 1) * 1.3 / 99);

export function cornerCoins(zone) {
  const field = zoneStats(zoneNumber(zone));
  const ordinaryReward = field.boss ? zoneStats(zoneNumber(zone)-1).reward : field.reward;
  return Math.max(1, Math.ceil(Math.max(Math.sqrt(ordinaryReward) * .55, ordinaryReward*.18)));
}

const result = (kind = 'none', extraTaps = 0, coins = 0) => ({ kind, extraTaps, coins });

function restore(saved) {
  const valid = saved && Number.isInteger(saved.streak) && saved.streak >= 0 && saved.streak <= 3
    && Number.isInteger(saved.target) && saved.target >= 0 && saved.target <= 3
    && Number.isInteger(saved.seed) && saved.seed >= 0 && saved.seed <= 0xffffffff
    && Number.isFinite(saved.window) && saved.window >= 1.5 && saved.window <= 2.8
    && Number.isFinite(saved.left) && saved.left >= 0 && saved.left <= saved.window;
  return valid ? { ...saved } : {
    streak: 0, target: 1, left: 2.8, window: 2.8,
    seed: Math.floor(Math.random() * 0x100000000),
  };
}

// Owns the aimed-shot challenge. Match remains the sole owner of HP and currency.
export class Corners {
  constructor(saved) {
    this.state = restore(saved);
  }

  get streak() { return this.state.streak; }
  get target() { return this.state.target; }
  get choice() { return this.streak === 3; }
  get remaining() { return this.choice ? 1 : this.state.left / this.state.window; }

  nextTarget() {
    const state = this.state;
    state.seed = (Math.imul(state.seed, 1664525) + 1013904223) >>> 0;
    const step = 1 + Math.floor((state.seed / 0x100000000) * 3);
    state.target = (state.target + step) % 4;
    state.left = state.window;
  }

  setWindow(zone) {
    const next = cornerWindow(zone);
    this.state.left *= next / this.state.window;
    this.state.window = next;
  }

  advance(seconds, zone) {
    if (!Number.isFinite(seconds) || seconds < 0) return;
    this.setWindow(zone);
    if (this.choice) return;
    const left = this.state.left - seconds;
    if (left > 0) {
      this.state.left = left;
      return;
    }
    // Several unattended windows need only one visible target change on return.
    this.nextTarget();
    this.state.left = this.state.window + left % this.state.window;
  }

  resolve(corner, zone) {
    if (!Number.isInteger(corner) || corner < 0 || corner > 3) return result();
    this.setWindow(zone);
    if (this.choice) {
      if (corner > 1) return result();
      this.state.streak = 0;
      this.nextTarget();
      return corner === 0 ? result('coins', 0, cornerCoins(zone)) : result('power', POWER_TAPS);
    }
    if (corner !== this.target) {
      this.state.streak = 0;
      this.nextTarget();
      return result('miss');
    }
    this.state.streak++;
    this.nextTarget();
    return result('star', 1);
  }
}

import { drawLights } from './floodlights.mjs';
import { drawSideline } from './sideline.mjs';
import { drawDistrict } from './district.mjs';
import { drawSupporters } from './supporters.mjs';
import { drawGrass, drawFrame } from './ground.mjs';
import { scenery, drawVenue } from './stadium.mjs';

export class Yard {
  constructor(canvas, reduced) {
    this.g = canvas.getContext('2d', { alpha: false });
    this.reduced = reduced;
    this.fire = this.goal = this.save = this.last = -Infinity;
    this.resize = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 3);
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      this.g.setTransform(canvas.width / 360, 0, 0, canvas.height / 480, 0, 0);
      this.last = -Infinity;
    });
    this.resize.observe(canvas);
  }

  contact(time, event, shot) {
    if (this.reduced) return;
    if (event.meteor) this.fire = time;
    if (event.goal) {
      this.goal = time;
      this.point = { x: shot.x * 360, y: shot.y * 480 };
    } else this.save = time;
    this.last = -Infinity;
  }

  draw(time, match) {
    const { zone, mode } = match.state;
    const { g, reduced } = this;
    const boss = mode === 'boss';
    const goalAge = time - this.goal;
    const interval = goalAge < .5 ? 1 / 60 : 1 / 30;
    if (zone === this.zone && boss === this.boss && this.last >= 0 &&
      (reduced || time - this.last < interval - .002)) return;
    this.zone = zone;
    this.boss = boss;
    this.last = time;
    const scene = {
      ...scenery(zone), time: reduced ? 0 : time, zone, boss,
      reduced, goalAge, fireAge: time - this.fire, saveAge: time - this.save, point: this.point,
    };
    g.lineCap = g.lineJoin = 'round';
    for (const draw of [drawDistrict, drawVenue, drawGrass, drawLights, drawSupporters, drawFrame, drawSideline]) {
      g.save();
      draw(g, scene);
      g.restore();
    }
  }
}

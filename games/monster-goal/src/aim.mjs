// Co-ordinates in the 360 × 480 pitch drawing. The entire quadrant accepts a thumb.
export const cornerPoint = i => ({ x:(i%2 ? 294 : 157)/360, y:(i<2 ? 174 : 229)/480 });

export function aimAt(x,y,choice=false) {
  if (x<107 || x>331 || y<144 || y>261) return null;
  return (x<220 ? 0 : 1) + (y<(choice?217:202) ? 0 : 2);
}

// First call fixes direction for this shot. Later taps still contribute normal damage.
// Once in flight we keep the ball's trajectory and reserve a new aimed shot instead.
export class ShotInput {
  constructor() {
    this.taps = 0;
    this.pending = null;
    this.last = -1;
    this.hold = -1;
    this.previous = null;
  }

  press(now) { this.hold = now + .18; }

  advance(corners,now,dt,zone,shot) {
    if (now > this.hold && this.pending === null && shot?.aim == null) corners.advance(dt,zone);
  }

  tap(corner,shot,now) {
    this.hold = -1;
    // A double tap that straddles the catch still belongs to the old target.
    if ((corner === this.previous?.corner && now-this.previous.time < .16) || (shot?.charged && corner === shot.aim)) corner = null;
    if (corner !== null && this.pending === null && (shot?.charged || shot?.aim == null)) {
      if (!shot || shot.charged) {
        this.pending = corner;
        return;
      }
      this.last = corner;
      shot.aim = corner;
      Object.assign(shot,cornerPoint(corner));
      shot.curve = this.curve(corner);
    }
    this.taps++;
  }

  get ready() { return this.taps > 0 || this.pending !== null; }

  curve(i) { return i%2 ? .074 : .052; }

  launch(corners) {
    const aim = this.pending;
    this.pending = null;
    if (aim !== null) this.taps++;
    // Casual shots cover the whole goal but never claim the precision reward.
    const candidates = [0,1,2,3].filter(i => i!==this.last &&
      (corners.choice ? i>=2 : i!==corners.target));
    const corner = aim ?? candidates[Math.floor(Math.random()*candidates.length)];
    this.last = corner;
    return {aim, ...cornerPoint(corner),curve:this.curve(corner)};
  }

  settle(shot,now) {
    if (shot?.aim != null) this.previous = {corner:shot.aim,time:now};
    const count = this.taps;
    this.taps = 0;
    return count;
  }
}

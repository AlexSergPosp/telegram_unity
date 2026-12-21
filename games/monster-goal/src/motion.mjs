import { WingFX } from './wing-fx.mjs';
import { KeeperMotion } from './keeper-motion.mjs';
import { CornerDisplay } from './corner-display.mjs';
import { drawMeter, hotBall, rush, fireTrail, blast } from './meteor.mjs';
import { drawBootFX } from './boot-fx.mjs';
import { drawTail, drawTaps, sample } from './flight-fx.mjs';
import { drawContact, damageLabel } from './impact-fx.mjs';
import { StrikerRig } from './striker-rig.mjs';

const WINDUP = .112;
const IMPACT = .344;
const clamp = t => Math.max(0, Math.min(1, t));
function ball(g, x, y, radius, rotation, color) {
  g.save();
  g.translate(x, y);
  g.rotate(rotation);
  g.lineWidth = Math.max(1, radius * .13);
  g.strokeStyle = '#211635';
  g.fillStyle = color;
  g.beginPath();
  g.arc(0, 0, radius, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.clip();
  for (let index = 0; index < 6; index++) {
    const angle = index * Math.PI * .4;
    const distance = index === 5 ? 0 : radius * .96;
    const patch = index === 5 ? radius * .34 : radius * .28;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    g.beginPath();
    for (let vertex = 0; vertex < 5; vertex++) {
      const direction = angle + vertex * Math.PI * .4;
      g.lineTo(dx + Math.cos(direction) * patch, dy + Math.sin(direction) * patch);
    }
    g.closePath();
    g.fillStyle = '#332349';
    g.fill();
    if (index < 5) {
      g.beginPath();
      g.moveTo(dx, dy);
      g.lineTo(Math.cos(angle) * radius * .32, Math.sin(angle) * radius * .32);
      g.stroke();
    }
  }
  g.restore();
}

// The ball presses into the net, drops onto the turf and skips once inside the posts.
function netBall(g,shot,w,h,age,reduced) {
  const side = shot.x < .61 ? 1 : -1;
  const depth = reduced ? 0 : Math.sin(age*18)*Math.exp(-age*5.8)*22;
  const sink = reduced ? 0 : 1 - Math.exp(-age*11);
  const fall = reduced ? 0 : clamp((age-.065)/.29);
  const bounce = reduced ? 0 : Math.sin(Math.PI*clamp((age-.355)/.19));
  const x = shot.x + side*(sink*9 + depth*.65 + fall*5)/360;
  const y = shot.y + (231/480-shot.y)*fall**2 - (depth*.64 + bounce*8)/480;
  g.save();
  g.globalAlpha = clamp((.58-age)/.12);
  ball(g,x*w,y*h,w*(.026-.005*sink),9+side*sink*3,'#fff9dc');
  g.restore();
}

function flight(g, shot, width, height, elapsed, reduced) {
  const t = clamp((elapsed - WINDUP) / (IMPACT - WINDUP));
  const point = sample(shot, t, width, height);
  const radius = width * (.045 - .019 * t);
  if (!reduced && shot.special) fireTrail(g,shot,width,height,t,radius);
  else if (!reduced) drawTail(g, shot, t, width, height, radius);
  const stretch = reduced ? 1 : 1 - .18*Math.max(0,1-t*9)
    + (shot.critical ? .23 : .14)*Math.sin(t*Math.PI);
  g.save();
  g.translate(point.x,point.y);
  g.rotate(point.angle);
  g.scale(stretch,1/stretch);
  ball(g,0,0,radius,t*9-point.angle,shot.special ? '#ffdf53' : shot.power ? '#bdfffc' : '#fff9dc');
  g.restore();
}

export class Motion {
  constructor({ canvas, striker, keeper, onKick }) {
    Object.assign(this, { canvas, striker, keeper, onKick });
    this.g = canvas.getContext('2d');
    this.impacts = [];
    this.taps = [];
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.rig = new StrikerRig(striker, this.reduced);
    this.goalie = new KeeperMotion(keeper, this.reduced);
    this.wing = new WingFX(this.reduced);
    this.markers = new CornerDisplay(this.reduced);
    this.lastBall = null;
    this.followAt = -Infinity;
    this.resize = new ResizeObserver(() => {
      const { width, height } = canvas.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio, 3);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      this.g.setTransform(ratio, 0, 0, ratio, 0, 0);
      this.width = width;
      this.height = height;
      this.rig.layout(width, height);
    });
    this.resize.observe(canvas);
  }

  start(time, manual, kick, direction, predict, resolve) {
    const { width, height } = this;
    if (!width || !height) return;
    const special = manual && kick.charged;
    this.rig.special = special;
    this.rig.begin(manual);
    const toe = this.rig.boot(time + WINDUP, WINDUP);
    const boot = { x: (toe.x + width * .027) / width, y: (toe.y - width * .026) / height };
    const from = this.lastBall || this.rig.juggle(time, width * .045);
    const returning = this.impacts.length && time - this.impacts.at(-1).time < .23;
    this.shot = { time, kick, assist:kick.assist, predict, resolve, boot, from, manual, special, returning, ...direction, charged:false };
    this.striker.dataset.pose = 'windup';
  }

  tap(time, x, y) {
    if (this.reduced || !this.width) return;
    const rect = this.canvas.getBoundingClientRect();
    this.taps.push({time, x:(x-rect.left)/rect.width, y:(y-rect.top)/rect.height, index:this.taps.length});
    if (this.taps.length > 5) this.taps.shift();
  }

  kick() {
    this.striker.dataset.pose = 'kick';
    this.onKick(this.shot.special,this.shot.manual);
  }

  reset() {
    this.goalie.reset();
    this.shot = null;
    this.impacts = [];
    this.lastBall = null;
    this.followAt = -Infinity;
    for (const node of [this.keeper, this.striker]) {
      node.getAnimations().forEach(animation => animation.cancel());
      node.dataset.pose = 'ready';
    }

  }

  draw(time, match, taps, opponent, pending) {
    const ready = match.canShoot;
    const manual = taps > 0;
    const critical = match.isCritical(taps);
    if (!this.width) return;
    const { width, height, g } = this;
    g.clearRect(0, 0, width, height);
    const shot = this.shot;
    const age = shot ? time - shot.time : 0;
    if (shot && !shot.charged) {
      shot.manual ||= manual;
      shot.power = match.corners.choice && shot.aim===1;
      shot.critical = critical || shot.power;
      shot.special = shot.manual && shot.kick.charged;
      if (age >= WINDUP) {
        shot.plan = shot.predict(shot,Math.max(0,IMPACT-age));
        shot.goal = shot.plan.event.goal;
        shot.charged = true;
        this.kick();
      }
    }
    const guard = match.corners.choice ? 0 : match.corners.target%2 ? -1 : 1;
    this.goalie.draw(time,this.shot,opponent,width,height,guard);
    if (!this.reduced && (this.shot?.special || this.shot?.power)) rush(g,width,height,(time-this.shot.time)/IMPACT);
    this.taps = this.taps.filter(tap => time-tap.time < .21);
    drawTaps(g,this.taps,time,width,height);
    this.impacts = this.impacts.filter(impact => time-impact.time < .88);
    if (!this.reduced) {
      for (const impact of this.impacts) {
        if (impact.event.meteor) blast(g,impact.shot,width,height,time-impact.time);
        drawContact(g,impact,width,height,time-impact.time);
      }
    }
    const recentKick = this.shot ? time - this.shot.time : time - this.followAt;
    this.rig.draw(g, time, recentKick < .42 ? recentKick : null);
    this.wing.draw(g,width,height,time,shot,this.impacts);
    if (shot && !this.reduced) drawBootFX(g,shot,width,height,age-WINDUP);
    if (shot && age >= IMPACT) {
      this.shot = null;
      this.lastBall = { x: shot.x * width, y: shot.y * height };

      this.striker.dataset.pose = 'ready';
      const event = shot.resolve(shot);
      if (event) {
        const impact = { shot, time, event };
        this.impacts.push(impact);
        if (!this.reduced) drawContact(g, impact, width, height, 0);
        if (!event.goal) ball(g, this.lastBall.x, this.lastBall.y, width*.026, 9, '#fff9dc');
        this.goalie.react(event,shot,time);
        this.markers.hit(event,shot,time,match.corners.streak);
        if (event.goal) this.rig.goalAt = time;
        this.followAt = shot.time;
      }
    } else if (shot && age >= WINDUP) flight(g, shot, width, height, age, this.reduced);
    else if (shot) {
      const t = clamp(age / WINDUP) ** 1.6;
      const x = shot.from.x + (shot.boot.x * width - shot.from.x) * t;
      const y = shot.from.y + (shot.boot.y * height - shot.from.y) * t;
      this.lastBall = { x, y };
      const radius = shot.returning ? .026 + .019*t : .045;
      ball(g, x, y, width * radius, shot.returning ? 9 - 6*t : t * 2, '#fff9dc');
    }
    else if (ready) {
      const recent = this.impacts.at(-1);
      const elapsed = recent ? time - recent.time : 1;
      const held = this.rig.juggle(time, width * .045);
      const x = held.x;
      const y = held.y;
      if (recent && !recent.event.goal && elapsed < .23 && !shot) {
        const t = clamp((elapsed - .055) / .175);
        const point = {
          x: recent.shot.x + (x / width - recent.shot.x) * t,
          y: recent.shot.y + (y / height - recent.shot.y) * t - Math.sin(t * Math.PI) * .03,
        };
        this.lastBall = { x: point.x * width, y: point.y * height };
        ball(g, point.x * width, point.y * height, width * (.025 + .02 * t), -t * 11, '#fff9dc');
      } else {
        const ground = this.rig.ground;
        const altitude = clamp((ground-y)/(.16*width));
        g.fillStyle = '#12253c73';
        g.beginPath();
        g.ellipse(x + 4, ground, width * (.055-.022*altitude), width * .011, 0, 0, Math.PI * 2);
        g.fill();
        this.lastBall = { x, y };
        if (match.charged) hotBall(g, x, y, width, match.meteorPower, this.reduced ? 0 : time);
        ball(g, x, y, width * .045, time * 3, match.charged ? '#ffe86b' : '#fff9dc');

      }
    }

    for (const impact of this.impacts) {
      const age = time - impact.time;
      if (impact.event.goal && age < .58) netBall(g,impact.shot,width,height,age,this.reduced);
      if (!impact.event.goal && age < .57) damageLabel(g, impact, width, height, age, this.reduced);
    }
    drawMeter(g,match,width,height,time,this.reduced);
    this.markers.draw(g,match,width,height,time,this.shot,pending);
  }
}

import { shortAmount } from './amount.mjs';
const ink = '#292832';
const clamp = value => Math.max(0, Math.min(1, value));
const HIT = .344;
const LAUNCH = .112;

function disc(g, x, y, radius, fill, line = 2) {
  g.beginPath();
  g.arc(x, y, radius, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  g.lineWidth = line;
  g.strokeStyle = ink;
  g.stroke();
}

function football(g, radius, turn) {
  g.save();
  g.rotate(turn);
  disc(g, 0, 0, radius, '#ffb54b', 2);
  g.save();
  g.clip();
  g.fillStyle = '#ff793b';
  g.fillRect(-radius, radius * .36, radius * 2, radius);
  g.lineWidth = 1.3;
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI * .4;
    const distance = i === 5 ? 0 : radius * .92;
    const size = radius * (i === 5 ? .35 : .32);
    const x = Math.cos(a) * distance;
    const y = Math.sin(a) * distance;
    g.beginPath();
    for (let vertex = 0; vertex < 5; vertex++) {
      const angle = a + vertex * Math.PI * .4;
      g.lineTo(x + Math.cos(angle) * size, y + Math.sin(angle) * size);
    }
    g.closePath();
    g.fillStyle = '#763b26';
    g.fill();
    g.strokeStyle = ink;
    g.stroke();
    if (i < 5) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(Math.cos(a) * radius * .34, Math.sin(a) * radius * .34);
      g.stroke();
    }
  }
  g.restore();
  g.beginPath();
  g.arc(-radius * .1, -radius * .1, radius * .68, -2.6, -1.1);
  g.strokeStyle = '#fff8c8';
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}

// Presentation only. Match supplies the earned assist, never this animation.
export class WingFX {
  constructor(reduced = false) {
    this.reduced = reduced;
    this.portraits = new Image();
    this.portraits.src = './assets/art/lineup-lite.webp';
  }

  point(shot, t, w, h) {
    const bend = Math.sin(t * Math.PI);
    return {
      x: w * (.909 + (shot.x + .017 - .909) * t - .045 * bend),
      y: h * (.75 + (shot.y - .75) * t - .075 * bend),
    };
  }

  portrait(g, w, h, age, damage) {
    if (age < 0 || age > .85) return;
    const k = w / 360;
    const arrival = this.reduced ? 1 : clamp(age / .11);
    const departure = this.reduced ? 1 : clamp((.85 - age) / .19);
    const slide = (1 - arrival) ** 2 * 65 + (1 - departure) ** 2 * 65;
    g.save();
    g.translate(w * .909 + slide * k, h * .75);
    g.scale(k*.86, k*.86);
    if (!this.reduced) g.rotate(-.09 + .065 * Math.sin(age * 12) * Math.exp(-age * 4));
    g.globalAlpha = this.reduced ? 1 : departure;
    disc(g, 1, 4, 23, '#4b392c');
    disc(g, 0, 0, 23, '#ffca70');
    if (this.portraits.naturalWidth) {
      const image = this.portraits;
      const sw = image.naturalWidth / 3;
      const sh = image.naturalHeight / 2;
      g.save();
      g.beginPath();
      g.arc(0, 0, 20.5, 0, 2 * Math.PI);
      g.clip();
      g.drawImage(image, sw, 0, sw, sh, -21, -21, 42, 42);
      g.restore();
    }
    g.font = '1000 10px Tahoma, Arial, sans-serif';
    g.textAlign = 'center';
    g.lineWidth = 3;
    g.strokeStyle = ink;
    g.fillStyle = '#fff7d2';
    g.strokeText('РЫЖИЙ', 0, 36);
    g.fillText('РЫЖИЙ', 0, 36);
    if (age >= HIT) {
      const label = '+' + shortAmount(Math.round(damage));
      g.font = '1000 '+(label.length>5?11:14)+'px Tahoma, Arial, sans-serif';
      g.fillStyle = '#ffcc64';
      g.strokeText(label, 0, -28);
      g.fillText(label, 0, -28);
    }
    g.restore();
  }

  flight(g, w, h, shot, age) {
    if (this.reduced || age < LAUNCH || age > HIT) return;
    const t = clamp((age - LAUNCH) / (HIT - LAUNCH));
    const k = w / 360;
    g.save();
    g.lineCap = 'round';
    for (let i = 5; i >= 1; i--) {
      const back = Math.max(0, t - i * .04);
      const next = Math.max(0, t - (i - 1) * .04);
      const a = this.point(shot, back, w, h);
      const b = this.point(shot, next, w, h);
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.lineWidth = (1 + (6 - i) * 1.7) * k;
      g.strokeStyle = i > 3 ? '#ffa84b65' : '#ffd875cc';
      g.stroke();
    }
    const point = this.point(shot, t, w, h);
    g.translate(point.x, point.y);
    g.scale(k, k);
    g.rotate(-.7);
    const stretch = 1 + .21 * Math.sin(t * Math.PI);
    g.scale(stretch, 1 / stretch);
    football(g, 13 - 4 * t, -t * 10 + .2);
    g.restore();
  }

  contact(g, w, h, impact, age) {
    if (this.reduced || age < 0 || age > .3) return;
    const k = w / 360;
    g.save();
    g.translate((impact.shot.x + .017) * w, impact.shot.y * h);
    g.scale(k, k);
    g.globalAlpha = clamp((.3 - age) / .18);
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3 + .3;
      const start = 10 + age * 38;
      const end = start + 7 - age * 13;
      g.beginPath();
      g.moveTo(Math.cos(angle) * start, Math.sin(angle) * start);
      g.lineTo(Math.cos(angle) * end, Math.sin(angle) * end);
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.strokeStyle = '#ffb44f';
      g.stroke();
    }
    g.restore();
  }

  draw(g, w, h, time, shot, impacts = []) {
    const recent = impacts.findLast(impact => impact.event.assist > 0);
    const active = shot?.assist > 0 ? shot : null;
    if (recent && !recent.event.goal) this.contact(g, w, h, recent, time - recent.time);
    const source = active || recent?.shot;
    const damage = active?.assist || recent?.event.assist;
    if (!source || !damage) return;
    const age = time - source.time;
    this.portrait(g, w, h, age, damage);
    if (active) this.flight(g, w, h, active, age);
  }
}


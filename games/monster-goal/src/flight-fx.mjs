const sky = { edge: '#2482c1', body: '#6ce9ff', core: '#f1ffff' };
const gold = { edge: '#bd5224', body: '#ffca35', core: '#fff9ad' };
const fire = { edge: '#c33523', body: '#ff7629', core: '#ffec55' };
const thunder = {edge:'#2156a1',body:'#36f3f0',core:'#f4fffe'};
export const palette = shot => shot.special ? fire : shot.power ? thunder : shot.critical ? fire : shot.manual ? gold : sky;

// Direction and normal come from the same curve as the ball centre.
export function sample(shot, t, width, height) {
  const dx = shot.x - shot.boot.x;
  const dy = shot.y - shot.boot.y;
  const vx = width * (dx + Math.PI * shot.curve * Math.cos(Math.PI*t));
  const vy = height * (dy - .392 * (1 - 2*t));
  const angle = Math.atan2(vy,vx);
  return {
    x: width * (shot.boot.x + dx*t + shot.curve*Math.sin(Math.PI*t)),
    y: height * (shot.boot.y + dy*t - .392*t*(1-t)),
    nx: -Math.sin(angle), ny: Math.cos(angle), angle,
  };
}

function streak(g, points, offset, halfWidth, color, start = 0, end = 1) {
  const from = Math.round(start*(points.length-1));
  const to = Math.round(end*(points.length-1));
  g.beginPath();
  for (const side of [1,-1]) {
    for (let i = from; i <= to; i++) {
      const j = side > 0 ? i : from + to - i;
      const { x, y, nx, ny } = points[j];
      const f = (j-from)/(to-from);
      const spread = halfWidth * Math.pow(f,.8) * Math.min(1, (1-f)*5);
      const d = offset * (1.2-.45*f) + side * spread;
      g.lineTo(x+nx*d,y+ny*d);
    }
  }
  g.closePath();
  g.fillStyle = color;
  g.fill();
}

export function drawTail(g, shot, t, width, height, radius) {
  if (t < .04) return;
  const colors = palette(shot);
  const length = Math.min(t, shot.critical ? .64 : shot.manual ? .49 : .33);
  const points = Array.from({length:17}, (_,i) => sample(shot,t-length*(1-i/16),width,height));
  const r = radius * Math.min(1,t*9) * (shot.critical ? 1.24 : shot.manual ? 1 : .8);
  g.save();
  g.globalAlpha = shot.manual ? .97 : .85;
  streak(g,points,0,r*1.14,colors.edge);
  streak(g,points,0,r,colors.body,.065);
  streak(g,points,0,r*.64,colors.core,.26);
  streak(g,points,-r*1.01,r*.13,colors.core,.07,.8);
  streak(g,points,r*1.22,r*.14,colors.body,.18,.94);
  if (shot.power) {
    for(const side of [-1,1]){
      g.beginPath();
      for(let i=0;i<=12;i++){
        const p=points[i+3];
        const off=side*radius*(i%2 ? 1.46 : .63)*Math.sin(i*Math.PI/12);
        g.lineTo(p.x+p.nx*off,p.y+p.ny*off);
      }
      g.strokeStyle='#196abf';
      g.lineWidth=4;
      g.stroke();
      g.strokeStyle='#cefffb';
      g.lineWidth=2;
      g.stroke();
    }
  }
  if (shot.critical) {
    streak(g,points,r*.53,r*.36,colors.body,0,.74);
    streak(g,points,-r*.57,r*.34,colors.body,.1,.69);
    streak(g,points,0,r*.28,'#fff',.49);
  }
  g.restore();
}

export function drawTaps(g, taps, time, width, height) {
  for (const tap of taps) {
    const t = (time - tap.time) / .21;
    if (t >= 1) continue;
    const size = width / 360;
    g.save();
    g.translate(tap.x * width, tap.y * height);
    g.scale(size,size);
    g.rotate(tap.index * .53 + t*.45);
    g.globalAlpha = 1-t*t;
    for (let i = 0; i < 5; i++) {
      g.rotate(2*Math.PI/5);
      const r = 9 + 18*(1-(1-t)**2);
      g.beginPath();
      g.moveTo(r, -1.8*(1-t));
      g.lineTo(r+9*(1-t),0);
      g.lineTo(r,1.8*(1-t));
      g.closePath();
      g.fillStyle = i%2 ? '#fffcd4' : '#ffd94b';
      g.fill();
    }
    g.restore();
  }
}

const INK = '#292832';
const clamp = value => Math.max(0, Math.min(1, value));

function line(g, points, color, width) {
  g.beginPath();
  points.forEach(([x,y], index) => index ? g.lineTo(x,y) : g.moveTo(x,y));
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}

function shape(g, points, fill, width = 1.1) {
  g.beginPath();
  points.forEach(([x,y], index) => index ? g.lineTo(x,y) : g.moveTo(x,y));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = width;
  g.stroke();
}

function sweep(g, age, color, strong) {
  if (age < -.07 || age > .13) return;
  const progress = clamp((age + .07) / .2);
  g.save();
  g.globalAlpha *= Math.sin(progress * Math.PI) * .82;
  // A tapered crescent follows the end of the swing, behind the toe.
  g.beginPath();
  g.moveTo(-40 - progress * 10, 30);
  g.bezierCurveTo(-32, 31, -13, 20, -6, -9 - progress * 8);
  g.bezierCurveTo(-9, 8, -22, 21, -40 - progress * 10, 30);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = strong ? 1.5 : 1.1;
  g.stroke();
  line(g,[[-38,20],[-27,16],[-17,6]],'#fff5d7',1.5);
  g.restore();
}

function contact(g, age, color, strong) {
  if (age < 0 || age > .15) return;
  const progress = age / .15;
  const length = (strong ? 26 : 20) * (1 - progress * .4);
  g.save();
  g.globalAlpha *= (1 - progress) ** .6;
  g.translate(-5,5);
  g.rotate(-.8);
  g.beginPath();
  g.arc(0,0,11+progress*17,.12,2.7);
  g.arc(0,0,11+progress*17,3.35,5.9);
  g.strokeStyle='#fff8df';
  g.lineWidth=2.4*(1-progress);
  g.stroke();
  for (let i=0; i<6; i++) {
    const angle = i * Math.PI / 3 + .2;
    const inner = 9 + progress * 13;
    const outer = inner + length;
    const thickness = strong ? .21 : .17;
    shape(g,[[Math.cos(angle-thickness)*inner,Math.sin(angle-thickness)*inner],
      [Math.cos(angle)*outer,Math.sin(angle)*outer],
      [Math.cos(angle+thickness)*inner,Math.sin(angle+thickness)*inner]],
    i % 2 ? '#fff8df' : color, 1.05);
  }
  g.restore();
}

function turf(g, age, strong) {
  if (age < 0 || age > .23) return;
  g.save();
  g.globalAlpha *= clamp((.23 - age) * 10);
  // Blades and clods scatter behind the swinging shoe, then fall back down.
  for (let i=0; i<(strong ? 7 : 4); i++) {
    const speed = 36 + i * 11;
    const x = -11 - age * speed;
    const y = 14 - (52 + i % 3 * 19) * age + 170 * age * age;
    g.save();
    g.translate(x,y);
    g.rotate(age * (i % 2 ? -10 : 13) + i);
    shape(g,[[-3,2],[-2,-2],[1,-4],[0,0],[4,-1],[2,3]],
      i % 3 ? '#a2ce62' : '#74623f',.85);
    g.restore();
  }
  g.restore();
}

/** Presentation only. Age starts at the actual contact between shoe and ball. */
export function drawBootFX(g, shot, width, height, age) {
  if (!shot || age < -.07 || age > .23) return;
  const strong = Boolean(shot.critical || shot.special);
  const color = strong ? '#ffba5a' : shot.manual ? '#ffe477' : '#a0e7e9';
  g.save();
  g.translate(shot.boot.x * width, shot.boot.y * height);
  g.scale(width / 360, width / 360);
  g.lineJoin = g.lineCap = 'round';
  sweep(g, age, color, strong);
  contact(g, age, color, strong);
  turf(g, age, strong);
  g.restore();
}

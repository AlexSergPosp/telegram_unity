// Decorative presentation only. Match events supply ages, never change match state.
const INK = '#292a30';

function shape(g, points, fill, width = 1.15) {
  g.beginPath();
  points.forEach(([x, y], index) => index ? g.lineTo(x, y) : g.moveTo(x, y));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = width;
  g.stroke();
}

function oval(g, x, y, rx, ry, fill, width = 1.15) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  if (width) { g.lineWidth = width; g.strokeStyle = INK; g.stroke(); }
}

function line(g, points, color = INK, width = 1.2) {
  g.beginPath();
  points.forEach(([x, y], index) => index ? g.lineTo(x, y) : g.moveTo(x, y));
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}

function arm(g, points, sleeve, skin) {
  line(g, points, INK, 6.4);
  line(g, points, sleeve, 4.1);
  const [x, y] = points.at(-1);
  oval(g, x, y, 2.5, 3, skin, .9);
}

function eyes(g, time, annoyed = false) {
  const blink = time % 5.7 > 5.55;
  for (const x of [-4, 4.2]) {
    if (blink) { line(g, [[x - 3, -1], [x + 3, -1]]); continue; }
    oval(g, x, -1.5, 3.8, 4.2, '#fff7dd', .8);
    oval(g, x + 1.7, -.9, 1.05, 1.5, INK, 0);
    if (annoyed) {
      shape(g, [[x - 3.5, -4.1], [x + 3.5, -3.4], [x + 3.5, -1.8], [x - 3.5, -2.8]], '#e9bf96', .6);
    }
  }
}

function scarf(g, time, lift, skin) {
  const left = -19;
  const right = 20;
  const y = 13 - lift * 33;
  const wave = Math.sin(time * 3.1) * 1.4;
  const middle = y + 4 + wave;
  shape(g, [[left - 3, y - 2], [-7, middle - 3], [8, middle - 4], [right + 3, y - 2],
    [right + 3, y + 4], [8, middle + 3], [-7, middle + 3], [left - 3, y + 4]], '#e5dca7');
  line(g, [[left - 2, y + .5], [-7, middle], [8, middle - .5], [right + 2, y + .5]], '#497368', 2.4);
  for (const x of [left - 3, right + 3]) {
    for (let i = 0; i < 3; i++) line(g, [[x, y + i * 2], [x + (x < 0 ? -3 : 3), y + i * 2 + wave]], '#497368', .8);
  }
  oval(g, left, y + 1, 2.5, 2.8, skin, .8);
  oval(g, right, y + 1, 2.5, 2.8, skin, .8);
}

function scarfFan(g, scene, excitement) {
  const { time, night } = scene;
  const goalAge = Number.isFinite(scene.goalAge) ? scene.goalAge : 0;
  const skin = night ? '#d5b08e' : '#edc599';
  const lift = excitement * (.86 + .14 * Math.sin(goalAge * 14));
  const hop = excitement * Math.abs(Math.sin(goalAge * 10)) * 5;
  g.save();
  g.translate(28 + Math.sin(time * .8) * .6, 154 - hop + Math.sin(time * 1.8) * .45);
  shape(g, [[-9, 12], [8, 11], [16, 42], [-17, 42]], night ? '#536b72' : '#657e86');
  shape(g, [[-3, 10], [3, 10], [3, 15], [-3, 16]], skin);
  for (const side of [-1, 1]) {
    arm(g, [[side * 10, 16], [side * 17, 19 - lift * 20], [side * 19, 14 - lift * 33]], '#657e86', skin);
  }
  oval(g, -10, -.5, 2.6, 3.5, skin);
  oval(g, 0, 0, 10.6, 12.7, skin);
  eyes(g, time);
  shape(g, [[7, -1], [11, 2], [7, 3]], skin, .8);
  // Drooping moustache becomes a grin when the home side scores.
  shape(g, [[-4, 5], [0, 3.8], [5, 5], [6, 8], [1, 6.5], [-4, 8]], '#655148', .6);
  if (excitement > .1) oval(g, .5, 9, 3.2, 2.1, '#713f3e', .8);
  else line(g, [[-2, 9], [3, 9.5]], INK, .8);
  shape(g, [[-11, -7], [-11, -12], [-6, -15], [5, -15], [10, -10], [17, -9], [17, -6], [0, -6]], '#b56d47');
  line(g, [[-4, -14], [-4, -8]], '#e2aa73', 1.3);
  scarf(g, time, lift, skin);
  g.restore();
}

function neighbour(g, scene, excitement) {
  const { time, night, saveAge } = scene;
  const goalAge = Number.isFinite(scene.goalAge) ? scene.goalAge : 0;
  const skin = night ? '#c4a79c' : '#dfbcae';
  const hop = excitement * Math.max(0, Math.sin(goalAge * 9 - .6)) * 4;
  const raise = excitement * .95;
  g.save();
  g.translate(77, 157 - hop + Math.sin(time * 1.5 + 2) * .7);
  oval(g, -8, -12, 5, 5, '#b9b4ac');
  shape(g, [[-9, 11], [9, 11], [14, 40], [-15, 40]], night ? '#756576' : '#9b7e8d');
  shape(g, [[-5, 9], [0, 14], [5, 9], [6, 17], [-4, 17]], '#e1d7c5');
  arm(g, [[-9, 17], [-13, 26], [-5, 26]], '#9b7e8d', skin);
  const wrist = [16 + Math.sin(time * 2.4) * .6, 17 - raise * 29];
  arm(g, [[9, 16], [16, 20 - raise * 11], wrist], '#9b7e8d', skin);
  oval(g, 0, 0, 10.3, 12.2, skin);
  shape(g, [[-10, -4], [-10, -10], [-5, -14], [5, -13], [11, -8], [9, -4], [3, -8], [-4, -8]], '#b9b4ac');
  eyes(g, time + 1.7, !excitement);
  for (const x of [-4.2, 4.2]) oval(g, x, -.7, 4.4, 4.8, 'rgba(235,242,227,.12)', .85);
  line(g, [[-.7, -1], [.4, -1]], INK, .8);
  line(g, [[5, 3], [8, 4], [5, 5]], INK, .8);
  if (excitement > .12) oval(g, 0, 8, 3.8, 2.8, '#6b3c41');
  else line(g, [[-3, 8], [2, saveAge < .6 ? 6 : 8]], INK, 1);
  // A wooden clapper with a real pivot. The handle stays in her hand.
  g.save();
  g.translate(...wrist);
  const clapAge = Number.isFinite(goalAge) ? goalAge : 0;
  g.rotate(-.25 + raise * .45 + Math.sin(time * 3 + clapAge) * excitement * .2);
  shape(g, [[-1, 0], [1.5, 0], [1.5, -12], [-1, -12]], '#b38f64', .8);
  g.translate(0, -11);
  g.rotate(Math.sin(time * (excitement ? 18 : 1.4)) * (excitement ? .65 : .08));
  shape(g, [[-5, -3], [6, -3], [6, 1.5], [-5, 1.5]], '#d0ad74', .9);
  line(g, [[-2, -2], [-2, 1]], '#7c694f', .6);
  g.restore();
  oval(g, ...wrist, 2.4, 2.6, skin, .8);
  g.restore();
}

export function drawSupporters(g, scene) {
  if (scene.fireAge < 1 && scene.goalAge > scene.fireAge) {
    scene = { ...scene, goalAge: scene.fireAge * 2 };
  }
  const excitement = Number.isFinite(scene.goalAge) && scene.goalAge < 2
    ? Math.min(1, scene.goalAge * 9) * Math.min(1, (2 - scene.goalAge) * 2.5) : 0;
  g.save();
  g.beginPath();
  g.rect(0, 118, 106, 78);
  g.clip();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  scarfFan(g, scene, excitement);
  neighbour(g, scene, excitement);
  g.restore();
}

// Presentation adapter. Coordinates belong to the 360 × 480 court, never to match rules.
const INK = '#29383c';
const birds = new WeakMap();
function shape(g, points, color, stroke = true) {
  g.beginPath();
  points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.closePath();
  g.fillStyle = color;
  g.fill();
  if (stroke) g.stroke();
}
function oval(g, x, y, rx, ry, color, stroke = true) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  if (stroke) g.stroke();
}
function line(g, points, color = INK, width = 1.5) {
  g.beginPath();
  points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
}
function cloud(g, x, y, scale, color) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(-28, 5);
  g.bezierCurveTo(-34, -5, -23, -13, -15, -8);
  g.bezierCurveTo(-13, -24, 11, -25, 15, -10);
  g.bezierCurveTo(31, -17, 43, 5, 27, 8);
  g.closePath();
  g.fill();
  g.restore();
}
function house(g, x, y, night, time, flip = false) {
  g.save();
  g.translate(x, y);
  if (flip) g.scale(-1, 1);
  shape(g, [[-2, 2], [71, 2], [71, 79], [-2, 79]], night ? '#747c9b' : '#e8d9bc');
  shape(g, [[-10, 2], [29, -25], [79, 2]], night ? '#41455f' : '#8b5250');
  shape(g, [[47, -14], [47, -28], [55, -28], [55, -9]], night ? '#64657e' : '#bda08a');
  line(g, [[1, 6], [69, 6]], night ? '#525d7d' : '#bba17c');
  for (const wx of [9, 43]) {
    shape(g, [[wx, 15], [wx + 20, 15], [wx + 20, 39], [wx, 39]], night ? '#f6c779' : '#b8dfe1');
    line(g, [[wx + 10, 15], [wx + 10, 39]]);
    shape(g, [[wx - 2, 39], [wx + 23, 39], [wx + 23, 42], [wx - 2, 42]], '#f0e3c6');
  }
  // The resident's curtains move independently from the rigid window frame.
  shape(g, [[43, 15], [49, 15], [48 + Math.sin(time * 1.2) * 1.5, 36], [43, 36]], night ? '#bf7882' : '#9ba6bd', false);
  shape(g, [[61, 15], [63, 15], [63, 36], [57 + Math.sin(time * 1.2) * 1.5, 36]], night ? '#bf7882' : '#9ba6bd', false);
  shape(g, [[9, 52], [28, 52], [28, 79], [9, 79]], night ? '#4a566b' : '#6c827e');
  oval(g, 23, 66, 1, 1, '#edcb75', false);
  // A sleeping cat on the sill, with a slow flick of its tail.
  oval(g, 53, 37, 7, 3, '#3d4655', false);
  shape(g, [[48, 37], [47, 28], [51, 31], [55, 28], [56, 37]], '#3d4655', false);
  oval(g, 50, 33, .8, 1, '#ede7bf', false);
  oval(g, 53.5, 33, .8, 1, '#ede7bf', false);
  g.beginPath();
  g.moveTo(57, 37);
  g.bezierCurveTo(63, 40, 63 + Math.sin(time * 1.1) * 2, 32, 60, 31);
  g.strokeStyle = '#5b6471';
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}
function tree(g, x, y, scale, time, night) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.rotate(Math.sin(time * .8 + x) * .021);
  g.lineWidth = 1.8;
  shape(g, [[-4, 39], [-3, 4], [3, 4], [5, 39]], night ? '#66596c' : '#8b7051');
  line(g, [[0, 20], [-12, 5]]);
  line(g, [[1, 13], [12, -1]]);
  const color = night ? '#4c675e' : '#7c9d57';
  g.beginPath();
  g.moveTo(-25, 11);
  g.bezierCurveTo(-40, -6, -24, -23, -13, -18);
  g.bezierCurveTo(-13, -37, 14, -36, 17, -22);
  g.bezierCurveTo(40, -24, 42, 1, 27, 7);
  g.bezierCurveTo(16, 25, -9, 20, -25, 11);
  g.fillStyle = color;
  g.fill();
  g.stroke();
  line(g, [[-21, 3], [-15, 6], [-10, 3]], night ? '#637d67' : '#9db76e', 2);
  g.restore();
}
function bunting(g, time, night) {
  g.beginPath();
  g.moveTo(-10, 106);
  g.quadraticCurveTo(176, 151, 370, 104);
  g.strokeStyle = night ? '#494c69' : '#58665b';
  g.stroke();
  for (let i = 0; i < 15; i++) {
    const x = 4 + i * 25;
    const y = 107 + 21 * Math.sin((x + 10) / 380 * Math.PI);
    const wind = Math.sin(time * 2.5 + i * .7) * 3;
    const colors = night ? ['#ba8d7d', '#b7bd91', '#829aaf'] : ['#cf8a79', '#d1c98d', '#83afb3'];
    shape(g, [[x, y], [x + 10, y + (180 - x) * .001], [x + 4 + wind, y + 14]], colors[i % 3]);
  }
  g.strokeStyle = INK;
}
function pigeon(g, time, night, goalAge) {
  let bird = birds.get(g);
  if (!bird) { bird = { start: -Infinity, next: 23 }; birds.set(g, bird); }
  if (time - bird.start >= 8 && (goalAge < .2 || time >= bird.next)) {
    bird.start = time;
    bird.next = time + 31;
  }
  const age = time - bird.start;
  const flying = age < 8;
  g.save();
  let x = 308, y = 90;
  if (flying) {
    if (age < 6) {
      x = 308 - age * 67;
      y = 90 - Math.sin(Math.min(1, age / 1.7) * Math.PI / 2) * 24;
    } else {
      const land = (age - 6) / 2;
      x = 430 - land * 122;
      y = 66 + 24 * land * land;
    }
  }
  g.translate(x, y);
  if (flying) g.scale(-1, 1);
  g.lineWidth = 1.3;
  oval(g, 0, 0, 5, 2.8, night ? '#acafbe' : '#798591');
  oval(g, 4, -3, 2.3, 2.3, night ? '#acafbe' : '#798591');
  shape(g, [[6, -3], [9, -2], [6, -1]], '#c9a06b', false);
  oval(g, 4.5, -3.8, .5, .5, '#26313b', false);
  if (flying) {
    const wing = Math.sin(time * 19) * 7;
    line(g, [[-3, -1], [-5, wing], [1, 1]], night ? '#acafbe' : '#536274', 2);
  } else line(g, [[-2, 2], [-3, 5], [1, 2], [2, 5]], '#65523e', 1);
  g.restore();
}

export function drawDistrict(g, scene) {
  const { time, night, goalAge } = scene;
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.lineWidth = 1.5;
  g.strokeStyle = INK;
  g.fillStyle = night ? '#777caa' : '#aad9dc';
  g.fillRect(0, 0, 360, 222);
  oval(g, night ? 281 : 299, 81, 18, 18, night ? '#ece4b8' : '#f4e5a1', false);
  if (night) oval(g, 287, 75, 17, 17, '#777caa', false);
  cloud(g, ((time * 1.1 + 70) % 480) - 60, 94, .95, night ? '#9597ba' : '#e5efdf');
  cloud(g, ((time * .55 + 295) % 480) - 60, 60, 1.4, night ? '#8589b0' : '#d9eae2');
  for (let i = 0; i < 8; i++) {
    const x = i * 51 - 14, h = 29 + (i % 3) * 12;
    g.fillStyle = night ? '#666e94' : '#95bab4';
    g.fillRect(x, 143 - h, 38, h + 15);
    g.fillStyle = night ? '#aaa38e' : '#b5d1c6';
    for (let j = 0; j < 3; j++) g.fillRect(x + 7 + j * 9, 151 - h, 4, 7);
  }
  house(g, -10, 119, night, time);
  house(g, 370, 117, night, time, true);
  // Old club shed under the trees provides a quieter centre behind the keeper.
  shape(g, [[129, 132], [241, 132], [241, 190], [129, 190]], night ? '#607179' : '#b7b79a');
  shape(g, [[121, 132], [137, 119], [229, 119], [249, 132]], night ? '#4a5d6c' : '#7b8e87');
  shape(g, [[159, 137], [209, 137], [209, 148], [159, 148]], night ? '#bcc49c' : '#e6dbaf');
  g.font = 'bold 6px Arial, sans-serif';
  g.textAlign = 'center';
  g.fillStyle = '#495551';
  g.fillText('ДВОР • 1986', 184, 145);
  tree(g, 99, 143, .63, time, night);
  tree(g, 266, 137, .76, time + .8, night);
  g.fillStyle = night ? '#405b54' : '#5f7e48';
  g.fillRect(0, 170, 360, 52);
  for (let i = 0; i < 13; i++) oval(g, i * 32 - 10, 171, 24, 12 + (i % 3) * 2,
    night ? '#405b54' : '#5f7e48', false);
  bunting(g, time, night);
  pigeon(g, time, night, goalAge);
  g.restore();
}

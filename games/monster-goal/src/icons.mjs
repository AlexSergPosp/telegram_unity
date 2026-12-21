const ink = '#261937';

function shape(g, points, fill) {
  g.beginPath();
  points.forEach(([x, y]) => g.lineTo(x, y));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.stroke();
}

function circle(g, x, y, r, fill) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  g.stroke();
}

const icons = {
  coin(g) {
    // Football token. Shared by the wallet, prices and flying goal rewards.
    g.save();
    g.strokeStyle = '#292832';
    g.lineWidth = 2.8;
    circle(g, 25, 26, 18.5, '#c17b30');
    circle(g, 22.5, 21.5, 18.5, '#f4bb42');
    circle(g, 22.5, 21.5, 13.8, '#ffda69');
    g.lineWidth = 1.7;
    g.strokeStyle = '#986128';
    const pentagon = [[22.5,14.5],[29,19.2],[26.5,26.8],[18.5,26.8],[16,19.2]];
    g.beginPath();
    for (const [x,y] of pentagon) {
      const dx=x-22.5, dy=y-21.5;
      const length=Math.hypot(dx,dy);
      g.moveTo(x,y);
      g.lineTo(22.5+dx/length*13.4,21.5+dy/length*13.4);
    }
    g.stroke();
    shape(g, pentagon, '#996025');
    g.strokeStyle = '#fff4b9';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(22.5,21.5,16,-2.75,-1.55);
    g.stroke();
    g.strokeStyle = '#895629';
    g.lineWidth = 1.7;
    for (const [x,y] of [[35.5,34],[30,39],[23.5,41]]) {
      g.beginPath();
      g.moveTo(x-1,y-2);
      g.lineTo(x+1,y);
      g.stroke();
    }
    g.restore();
  },
  bolt(g) {
    shape(g, [[28, 3], [9, 26], [21, 26], [17, 44], [39, 19], [26, 19], [31, 4]], '#ffe456');
  },
  auto(g) {
    circle(g, 24, 25, 16, '#70e7c1');
    shape(g, [[20, 16], [33, 24], [20, 32]], '#fffae0');
  },
  sound(g) {
    shape(g, [[8, 19], [16, 19], [27, 10], [27, 38], [16, 29], [8, 29]], '#f3e4ff');
    g.beginPath();
    g.arc(27, 24, 8, -1, 1);
    g.stroke();
    g.beginPath();
    g.arc(27, 24, 14, -.83, .83);
    g.stroke();
  },
  mute(g) {
    shape(g, [[8, 19], [16, 19], [27, 10], [27, 38], [16, 29], [8, 29]], '#f3e4ff');
    g.beginPath();
    g.moveTo(33, 18);
    g.lineTo(43, 30);
    g.moveTo(43, 18);
    g.lineTo(33, 30);
    g.stroke();
  },
  cup(g) {
    shape(g, [[11, 12], [3, 12], [4, 23], [14, 27], [33, 27], [43, 21], [45, 12], [36, 12], [33, 20], [13, 20]], '#eb9b44');
    shape(g, [[11, 7], [37, 7], [35, 24], [28, 29], [28, 35], [36, 38], [36, 43], [12, 43], [12, 38], [21, 35], [21, 29], [14, 24]], '#ffdb69');
    g.beginPath();
    g.moveTo(17, 12);
    g.lineTo(17, 21);
    g.strokeStyle = '#fff9ac';
    g.stroke();
  },
  heart(g) {
    const path = new Path2D('M24 43 Q2 28 2 17 C2 3 17 1 24 12 C32 1 46 4 46 17 Q46 28 24 43Z');
    g.fillStyle='#ff5365';
    g.fill(path);
    g.save();
    g.clip(path);
    g.fillStyle='#c42b52';
    g.fill(new Path2D('M0 23Q24 43 48 16V48H0Z'));
    g.restore();
    g.lineWidth=3.6;
    g.stroke(path);
    g.strokeStyle='#ffe1cf';
    g.stroke(new Path2D('M9 16Q10 10 16 11'));
  },
  timer(g) {
    shape(g,[[20,3],[29,3],[29,9],[20,9]],'#f5cf62');
    shape(g,[[34,11],[38,7],[43,12],[39,16]],'#5cbdaf');
    circle(g,24,27,18,'#4cc4a3');
    circle(g,24,27,13.4,'#fffbe6');
    g.lineWidth=3.5;
    g.beginPath();
    g.moveTo(24,18);g.lineTo(24,27);g.lineTo(31,30);
    g.stroke();
    circle(g,24,27,2,'#283242');
  },
  boot(g) {
    shape(g, [[7, 8], [21, 6], [24, 20], [30, 24], [42, 27], [44, 34], [39, 40], [8, 39], [5, 35]], '#ff684f');
    shape(g, [[6, 33], [19, 35], [41, 31], [44, 35], [40, 40], [35, 40], [33, 43], [29, 40], [17, 41], [15, 44], [10, 41], [6, 40]], '#fff7df');
    g.beginPath();
    g.moveTo(17, 15);
    g.lineTo(23, 13);
    g.moveTo(19, 22);
    g.lineTo(25, 20);
    g.strokeStyle = '#fff2c4';
    g.stroke();
  },
  curve(g) {
    shape(g, [[5, 35], [15, 42], [29, 43], [40, 34], [42, 24], [36, 17], [35, 24], [28, 33], [17, 36]], '#fff090');
    circle(g, 26, 17, 13, '#fbebdc');
    shape(g, [[23, 11], [29, 10], [33, 16], [29, 22], [22, 20]], '#564371');
    g.beginPath();
    g.moveTo(6, 18);
    g.lineTo(1, 22);
    g.moveTo(12, 27);
    g.lineTo(6, 30);
    g.stroke();
  },
};

export function drawIcon(canvas, icon = canvas.dataset.icon) {
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, 48, 48);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.strokeStyle = ink;
  g.lineWidth = 2.7;
  icons[icon]?.(g);
}

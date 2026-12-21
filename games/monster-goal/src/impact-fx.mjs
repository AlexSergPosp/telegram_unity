import { shortAmount } from './amount.mjs';
import { palette } from './flight-fx.mjs';

const ink = '#2b1b35';
const clamp = t => Math.min(1,Math.max(0,t));
const confetti = ['#ffdf55','#70f4ef','#fa7669','#b6ee49','#fff6cf'];

function star(g, x, y, radius, color, count, twist, outline = 0) {
  g.beginPath();
  for (let j = 0; j < count*2; j++) {
    const angle = j * Math.PI/count + twist;
    const r = radius * (j%2 ? .38 : count>5 && j%4 ? .68 : 1);
    g.lineTo(x + Math.cos(angle)*r, y + Math.sin(angle)*r);
  }
  g.closePath();
  if (outline) {
    g.lineWidth = outline;
    g.strokeStyle = ink;
    g.stroke();
  }
  g.fillStyle = color;
  g.fill();
}

function catchBurst(g, shot, event, age) {
  const colors = palette(shot);
  const big = event.meteor || event.critical;
  const size = event.meteor ? 55 : event.critical ? 39 : shot.manual ? 30 : 23;
  const t = age / (big ? .32 : .24);
  if (t >= 1) return;
  const turn = shot.x < .61 ? .15 : -.26;
  g.save();
  g.lineJoin = 'round';
  if (t < .5) {
    const r = size * (.68 + .38*Math.sin(t*7));
    g.globalAlpha = clamp((.5-t)*6);
    star(g,0,0,r,colors.body,10,turn,2.6);
    star(g,0,0,r*.73,'#fffce2',10,turn+.14);
  }
  // Solid spikes split into short curved strokes and four-point sparkles.
  g.globalAlpha = 1-t*t;
  const radius = size * (.32 + .85*(1-(1-t)**3));
  for (let i=0; i<3; i++) {
    const a = turn+i*Math.PI*2/3+t*.45;
    g.beginPath();
    g.arc(0,0,radius,a,a+1.24-t*.85);
    g.strokeStyle = i===1 ? colors.body : '#fffce0';
    g.lineWidth = (big ? 4 : 2.5)*(1-t);
    g.stroke();
  }
  for (let i=0; i<(big ? 9 : 6); i++) {
    const a = turn+i*2.4;
    const d = radius*(1.04+.34*Math.sin(i*14)) + t*10;
    const r = (big ? 8 : 5.5)*(1-t*t);
    star(g,Math.cos(a)*d,Math.sin(a)*d + t*t*13,r,i%2 ? colors.core : colors.body,4,a+t,1.5*(1-t));
  }
  g.restore();
}

function celebration(g, age, boss) {
  const t = age/(boss ? .86 : .56);
  if (t >= 1) return;
  g.save();
  g.globalAlpha = clamp((1-t)*4);
  for (let i=0;i<(boss ? 36 : 22);i++) {
    const angle = i * 2.4;
    const dx = Math.cos(angle) * (72 + (i*29)%66);
    const dy = Math.sin(angle) * (42 + (i*31)%63);
    const travel = 1-(1-t)**2;
    const x = dx*travel;
    const y = dy*travel - 92*t + 174*t*t;
    g.save();
    g.translate(x,y);
    g.rotate(angle + (i%2 ? 6 : -8)*t);
    if (i%5 === 0) {
      star(g,0,0,7.4,'#ffe156',5,0,2);
    } else {
      g.scale(.24+.76*Math.abs(Math.cos(i+t*11)),1);
      g.fillStyle = confetti[i%confetti.length];
      g.fillRect(-2,-4,4,8);
    }
    g.restore();
  }
  g.restore();
}

export function drawContact(g, impact, width, height, age) {
  const { shot,event } = impact;
  g.save();
  g.translate(shot.x*width, shot.y*height);
  g.scale(width/360,width/360);
  if (!event.goal) catchBurst(g,shot,event,age);
  else if (age >= .055) celebration(g,age-.055,event.boss);
  g.restore();
}

export function damageLabel(g, impact, width, height, age, reduced) {
  const { shot, event } = impact;
  const gold = event.goal;
  const hard = event.meteor || event.critical || event.opening;
  const label = gold ? '+' + event.reward : '−' + shortAmount(event.damage-event.assist) + (event.opening?'!':'');
  const t = reduced ? 1 : clamp(age/.19);
  const bounce = reduced ? 1 : .88+.12*t+.39*Math.sin(t*Math.PI);
  const offset = reduced ? 0 : Math.min(1,age/.58);
  const direction = shot.x < .61 ? -1 : 1;
  const y = Math.max(height*.235,shot.y*height - width*(.042+offset*.092));
  g.save();
  g.lineJoin = 'round';
  g.font = '900 ' + (gold ? 23 : hard ? 21 : 17) + 'px Tahoma, sans-serif';
  const scale = width/360 * bounce;
  const edge = scale*(g.measureText(label).width/2+6);
  const x = shot.x*width+direction*width*(.086+.029*offset);
  g.translate(Math.max(edge,Math.min(width-edge,x)),y);
  g.scale(scale,scale);
  if (!reduced) g.rotate(direction * (.11 - .16*t));
  g.globalAlpha = clamp((.46-age)*9);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 4;
  g.strokeStyle = ink;
  g.fillStyle = gold ? '#ffea55' : hard ? '#ff9b51' : palette(shot).core;
  g.strokeText(label,0,0);
  g.fillText(label,0,0);
  g.restore();
}

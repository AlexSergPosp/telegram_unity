import { sample } from './flight-fx.mjs';

const ink = '#251d31';
const clamp = t => Math.min(1,Math.max(0,t));
const colors = ['#ffd33f','#ffcd35','#ffaf2b','#ff9223','#ff6726','#ff4622'];

function mark(g, d, fill, line=0) {
  const shape = new Path2D(d);
  g.fillStyle = fill;
  g.fill(shape);
  if (line) {
    g.strokeStyle=ink;
    g.lineWidth=line;
    g.stroke(shape);
  }
}

function ember(g, phase) {
  g.save();
  g.translate(0,2);
  g.rotate(.12*Math.sin(phase));
  const tip = 4*Math.sin(phase*2);
  mark(g,'M-14 4 C-18 -4 -12 -11 -14 -17 Q-9 -14 -8 -10 Q-7 -17 -1 '+(-26+tip)+
    ' Q-2 -19 4 -10 Q7 -8 9 -16 Q22 0 10 10 Q-6 21 -14 4Z','#fa5126',2.4);
  mark(g,'M-11 5 Q-13 -2 -9 -8 L-7 -3 L-1 -16 Q1 -7 7 -5 L9 -9 Q16 5 6 10Z','#ffce29');
  g.restore();
}

export function hotBall(g,x,y,width,power,time) {
  g.save();
  g.translate(x,y);
  const k = width/360;
  g.scale(k*1.14,k*(1.12 + .105*(power-3)));
  ember(g,time*11);
  g.restore();
}

// A small hand-painted football on fire doubles as the charge meter emblem.
function badge(g, hot, time) {
  if (hot) ember(g,time*9);
  g.beginPath();
  g.arc(0,2,11,0,Math.PI*2);
  g.fillStyle=hot?'#fff3a2':'#fff7dd';
  g.fill();
  g.strokeStyle=ink;
  g.lineWidth=2;
  g.stroke();
  g.save();
  g.clip();
  g.translate(0,2);
  g.rotate(hot ? time*1.6 : -.19);
  mark(g,'M0 -5 L5 -1 L3 4 H-3 L-5 -1Z',ink);
  for(let i=0;i<5;i++) {
    g.rotate(Math.PI*.4);
    mark(g,'M-1 -4 L-.7 -9 L-4 -11 L0 -14 L4 -11 L.7 -9 L1 -4Z',ink);
  }
  g.restore();
}

export function drawMeter(g,match,width,height,time,reduced) {
  const hits = match.meteorHits;
  if (!hits || match.onMap) return;
  const {charge} = match.state;
  const hot = match.charged;
  const scale = width/360;
  g.save();
  g.lineJoin = 'round';
  g.translate(width-117*scale,height-27*scale);
  g.scale(scale*.94,scale*.94);
  if (reduced) time=0;
  if (hot) {
    g.translate(52,0);
    const pulse=1+.035*Math.sin(time*7);
    g.scale(pulse,pulse);
    g.translate(-52,0);
  }
  g.font='900 12px Arial, sans-serif';
  g.textAlign='center';
  g.lineWidth=4;
  g.strokeStyle=ink;
  g.fillStyle=hot?'#ffe462':'#fff6da';
  const name=(hot?'ТАП ×':'МЕТЕОР ×')+match.meteorPower;
  g.strokeText(name,66,-6);
  g.fillText(name,66,-6);
  mark(g,'M18 1 L112 1 L107 14 L13 14Z',ink,2);
  for(let i=0;i<hits;i++){
    const step = 87 / hits;
    g.save();
    g.translate(22+i*step,3);
    g.transform(1,0,-.3,1,0,0);
    const lit = charge>i;
    g.fillStyle = lit ? colors[Math.floor(i*colors.length/hits)] : '#69637a';
    g.fillRect(0,0,step-1.1,9);
    g.fillStyle = lit ? '#fff096' : '#948da5';
    g.fillRect(0,0,step-1.1,2);
    g.restore();
  }
  g.translate(14,1);
  badge(g,hot,time);
  g.restore();
}

// Ink speed lines are confined to the edge of the pitch, leaving the action clear.
export function rush(g,width,height,progress) {
  if(progress<0 || progress>1) return;
  g.save();
  g.translate(width*.55,height*.48);
  g.scale(width/360,height/480);
  g.globalAlpha=.84*Math.sin(Math.PI*progress);
  for(let i=0;i<34;i++) {
    const a=i*2.4;
    const x=Math.cos(a)*240, y=Math.sin(a)*289;
    const length=.37+(i*13%22)/100+.11*Math.sin(progress*8+i);
    g.beginPath();
    g.moveTo(x,y);
    g.lineTo(x*length,y*length);
    g.lineTo(x-y*.037,y+x*.037);
    g.fillStyle=i%3===1?'#fff7b8':i%3===2?'#ff9422':'#65253d';
    g.fill();
  }
  g.restore();
}

export function fireTrail(g,shot,width,height,t,radius) {
  const p=sample(shot,t,width,height);
  g.save();
  g.translate(p.x,p.y);
  g.rotate(p.angle);
  const length = clamp(t*3.6);
  g.scale(radius/14*Math.max(.18,length),radius/14);
  g.lineJoin='round';
  const flick = Math.sin(t*21)*11;
  mark(g,'M9 -10 C-4 -29 -32 -13 -57 -29 L-48 -16 L-102 -23 L-76 -10 L'+
    (-134+flick)+' -1 L-69 9 L-90 18 L-46 15 L-57 23 Q-4 22 11 11Z','#ff4322',2);
  mark(g,'M10 -7 L-36 -16 L-28 -9 L-80 -14 L-57 -6 L-113 0 L-41 6 L-55 14 Q-5 16 10 8Z','#ffac18');
  mark(g,'M8 -7 L-48 -8 L-31 -3 L-82 0 L-26 6 L-35 10 L9 7Z','#fff79b');
  g.restore();
  for(let i=0;i<6;i++) {
    const u=(t*1.6+i*.19)%1;
    if (u>t*2) continue;
    const r=sample(shot,Math.max(0,t-u*.53),width,height);
    const side=i%2?1:-1;
    g.save();
    g.translate(r.x+side*r.nx*radius*(1.6+u),r.y+side*r.ny*radius*(1.6+u));
    g.rotate(r.angle);
    g.scale(1-u,1-u);
    mark(g,'M0 0 L-13 -3 L-8 2Z','#ffcc31',1.3);
    g.restore();
  }
}

export function blast(g,shot,width,height,age) {
  if (age>.42) return;
  const t=age/.42;
  g.save();
  g.translate(shot.x*width,shot.y*height);
  g.scale(width/360,width/360);
  g.globalAlpha=(1-t)**1.5;
  g.lineJoin='round';
  for(let i=0;i<11;i++) {
    g.rotate(Math.PI*2/11);
    const radius=22+(1-(1-t)**3)*(50+(i*19)%42);
    g.save();
    g.translate(radius,0);
    g.scale(1-t,1-t);
    mark(g,'M-18 2 L-3 -7 L-5 -2 L17 -8 L-4 7 L-2 2Z',i%3?'#ffdd36':'#fff7d2',1.6);
    g.restore();
  }
  g.restore();
}

const ink = '#242632';
function shape(g,d,fill,width=1.5) {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (width) { g.strokeStyle = ink; g.lineWidth = width; g.stroke(p); }
}
function dot(g,x,y,w,h,fill,width=0) {
  g.beginPath();
  g.ellipse(x,y,w,h,0,0,2*Math.PI);
  g.fillStyle = fill;
  g.fill();
  if (width) { g.lineWidth=width; g.strokeStyle=ink; g.stroke(); }
}

function mascot(g,{night,time,goalAge,saveAge}) {
  const cheer = goalAge < 1.2 ? Math.sin(Math.PI * goalAge/1.2) : 0;
  const alert = saveAge < .61 ? Math.sin(Math.PI * saveAge/.61)**2 : 0;
  const fur = night ? '#bb8053' : '#da9352';
  const cream = night ? '#e4d8bf' : '#fff1d2';
  const brown = night ? '#875449' : '#a15a36';
  g.save();
  g.translate(28,386);
  g.scale(-.72,.72);
  dot(g,1,1,33,5,'#142e3c66');
  const hop = cheer * Math.abs(Math.sin(goalAge<1.2 ? goalAge*10 : 0));
  g.translate(0,-10*hop);
  g.save();
  g.translate(14,-8);
  g.rotate(.12 + .35*Math.sin(time*6) + cheer*.51*Math.sin(time*19));
  shape(g,'M0 0 Q9 -9 12 -18 Q15 -24 18 -19 C23 -12 16 3 3 5Z',fur);
  shape(g,'M12 -16 Q15 -23 17 -19 Q20 -15 18 -11 L15 -14L14 -12Z',cream,0);
  g.restore();
  // Haunch, far paw, bib and the near foreleg.
  shape(g,'M-9 -27 Q12 -29 18 -10 Q22 1 14 1 H6 L-11 -5 Z',fur);
  shape(g,'M-12 -19 L-13 -5 Q-22 -6 -20 1 H-10 L-5 -16',cream);
  shape(g,'M-14 -29 Q-19 -18 -11 -9 L-9 -4 L-4 -6 L2 -25Z',cream);
  shape(g,'M-9 -15 L-8 -4 Q-16 -4 -14 2 H-2 L0 -12',cream);
  shape(g,'M17 -4 Q18 -14 10 -14 Q3 -13 6 -5 C-2 -5 -1 2 3 2 H16 Q19 1 18 -6',fur);
  shape(g,'M2 1 Q0 -3 6 -4 L9 1Z',cream,0);
  shape(g,'M-15 -28 L4 -29 L4 -24 Q-4 -21 -14 -22Z','#cf4936');
  dot(g,-11,-21,2.3,2.7,'#ffce54',1.2);
  g.translate(-6,-31);
  g.rotate(.07+alert*.36+cheer*.45+.045*Math.sin(time*3.5));
  shape(g,'M-10 -7 Q-19 -27 -7 -20 L-2 -10Z',brown);
  shape(g,'M-14 -2 C-15 -18 9 -21 13 -7 Q17 9 0 9 L-12 8Z',fur);
  shape(g,'M-7 3 Q-11 14 -23 10 Q-29 6 -25 1Z',ink);
  g.save();
  g.translate(-20,7);
  g.rotate(.13*Math.sin(7*time));
  g.scale(1,1+.16*Math.sin(8*time)+.37*cheer);
  shape(g,'M-2 0 C-5 11 3 12 4 1Z','#f5887e',1.1);
  g.restore();
  shape(g,'M-1 0 Q-6 8 -19 7 Q-30 7 -27 -3 L-13 -4 Q-7 -7 -1 0',cream);
  dot(g,-26,-3,4.7,3.5,ink);
  dot(g,-27,-4,1.4,.7,'#bec5cc');
  if (time%4.4>4.26 || hop>.7) shape(g,'M-12 -6 Q-8 -11 -4 -6',null);
  else {
    dot(g,-8,-6.4,4.8,5,'#fffbed',1.25);
    dot(g,-10,-6.2-alert*2,1.75,2.3,ink);
  }
  dot(g,-17,0,.8,.8,ink);
  dot(g,-14,2,.8,.8,ink);
  g.translate(5,-12);
  g.rotate(-.15*alert-.36*hop);
  shape(g,'M-2 0 Q3 -5 9 -1 C19 13 13 20 5 14 Q1 11 -2 0Z',brown);
  g.restore();
}

export function drawSideline(g,scene) {
  mascot(g,scene);

}

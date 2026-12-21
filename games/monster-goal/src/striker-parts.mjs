const ink='#191718';
const blue='#7088ba', skin='#f9c9a4', cream='#fff3d5', fabric='#302d30';
function path(g,d,fill,weight=6) {
  const p=new Path2D(d);
  if(fill) { g.fillStyle=fill; g.fill(p); }
  if(weight) { g.lineWidth=weight; g.strokeStyle=ink; g.stroke(p); }
}
function limb(g, d, width, color) {
  const p=new Path2D(d);
  g.strokeStyle=ink; g.lineWidth=width+11; g.stroke(p);
  g.strokeStyle=color; g.lineWidth=width; g.stroke(p);
}
function rotateAt(g,x,y,angle) {
  g.translate(x,y); g.rotate(angle); g.translate(-x,-y);
}

function sneaker(g) {
  path(g,'M-44 51Q-41 15 -26 -5L9 -4Q28 -24 38 -4Q117 8 124 49L124 59L-44 59Z','#b23832');
  path(g,'M51 54Q63 26 85 16Q118 24 124 52Z',cream,5);
  path(g,'M-44 50Q33 56 124 50L125 68Q41 74 -44 67Z',cream);
  path(g,'M12 16L31 0L42 4L24 22ZM33 24L53 7L66 11L45 30Z',cream,4);
}
export function leg(g,hip,knee,ankle,tilt,near) {
  g.save();
  g.translate(knee.x,knee.y);
  g.rotate(Math.atan2(knee.x-ankle.x,ankle.y-knee.y));
  path(g,'M-21 -24H21V170H-21Z',skin);
  path(g,'M-21 139Q0 144 21 139V221H-21ZM-21 157Q0 162 21 157', '#fffefd',5);
  g.restore();
  g.save();
  g.translate(ankle.x,ankle.y);
  g.rotate(tilt);
  sneaker(g);
  g.restore();
  g.save();
  g.translate(hip.x,hip.y);
  g.rotate(Math.atan2(hip.x-knee.x,knee.y-hip.y));
  path(g,'M-59 -65L59 -66L67 199Q7 210 -68 201Z',fabric);
  if(near) {
    path(g,'M-69 49L3 49L2 156L-68 154Z','#373336',5);
    path(g,'M-73 37L5 40L0 85L-73 81Z','#393538',5);
  } else {
    path(g,'M40 41H68L70 148H42Z','#383539',5);
    path(g,'M37 35H70L74 75H39Z','#403d40',5);
  }
  g.restore();
}

export function torso(g) {
  path(g,'M216 684Q217 482 254 365Q276 293 332 261L382 259Q430 266 432 330Q422 520 469 674Q353 713 216 684Z',blue);
  path(g,'M336 264C322 362 406 364 414 287',null,5);
  path(g,'M343 257Q345 343 390 322L409 286L400 241Z',cream);
  path(g,'M349 228L349 292Q382 339 403 288L401 233Z',skin);
}

function palm(g,fist) {
  if(fist) {
    path(g,'M-21 -8Q-39 8 -30 38L-22 51L12 55Q39 54 34 29L32 6Q25 -10 5 -8Z',skin);
    path(g,'M-22 5Q-3 18 13 8L17 20Q-3 32 -21 22',skin,4);
  } else {
    path(g,'M-19 -5C-35 7 -23 46 -30 96Q-31 112 -19 106L-8 65L-12 105Q-13 121 1 114L11 69L10 105Q13 119 22 112Q38 45 25 1L20 -5Z',skin,5);
  }
}
export function nearArm(g,p) {
  const swing=.53*p.effort+.47*p.drive, joy=p.cheer;
  g.save();
  g.translate(295,348);
  const angle=.012*p.idle+swing*1.01+joy*1.88;
  g.rotate(angle);
  // Start exactly on the quadratic shoulder outline, even with arms raised.
  const t=.2+.13*angle;
  const x=254+44*t+34*t*t-295, y=365-144*t+40*t*t-348;
  const u=x*Math.cos(angle)+y*Math.sin(angle), v=y*Math.cos(angle)-x*Math.sin(angle);
  limb(g,'M0 56V134',54,cream);
  g.save();
  g.translate(0,135);
  g.rotate(-.035-swing*.48+joy*.82);
  limb(g,'M0 0V162',52,cream);
  g.translate(0,188);
  palm(g,joy>.3);
  path(g,'M-25 -28Q0 -21 26 -28V0Q0 5 -25 0Z',cream,5);
  g.restore();
  path(g,'M'+u+' '+v+'Q-46 43 -49 126Q-4 151 50 130L45 4',blue);
  g.restore();
}
export function farArm(g,p) {
  // At rest the hand sits behind the fringe. A goal opens the forearm into a fist pump.
  const joy=p.cheer;
  g.save();
  g.translate(414,332);
  g.rotate(-.45+p.drive*.55-joy*.34+.018*p.idle);
  limb(g,'M0 0H212',54,cream);
  g.save(); g.translate(212,0);
  g.rotate(-2.24+p.drive*1.24+joy*1.78);
  limb(g,'M0 0H148',51,cream);
  path(g,'M120 -26V26H152V-26Z',cream,5);
  g.translate(166,0);g.rotate(-Math.PI/2);
  palm(g,true);
  g.restore();
  path(g,'M-16 -47L150 -58L115 55L-12 49Z',blue);
  path(g,'M39 -5L-3 46',null,5);
  g.restore();
}

const headOutline = 'M273 121Q288 84 339 62L330 51L354 55Q453 1 520 115L510 116Q520 141 518 172L504 208Q511 293 446 300Q405 303 386 288L362 273L344 266L322 265L316 242Q302 236 300 218L288 221L280 183L268 185Q269 143 288 119Z';
export function face(g,original,atlas,p) {
  g.save();
  rotateAt(g,378,268,-p.lean*.3-p.cheer*.11+p.effort*.07+p.idle*.009);
  g.save();
  const outline = new Path2D(headOutline);
  g.clip(outline);
  g.drawImage(original,260,30,270,280,260,30,270,280);
  if (p.face==='blink' || p.face==='focus') {
    for (const [x,y,r] of [[402,182,39],[480,174,32]]) {
      g.save();
      g.translate(x,y);
      g.rotate(-.09);
      if(p.face==='blink') {
        path(g,`M${-r} -1A${r} ${r} 0 0 0 ${r} -1Z`,skin,3);
        path(g,`M${-r} -1Q0 16 ${r} -1`,null,5);
      } else {
        g.scale(x<440?1:-1,1);
        path(g,`M${-r} 0 L${r} 13 L${r} -3 L${-r} -3Z`,skin,0);
        path(g,`M${-r} -2 L${r} 13`,null,7);
        path(g,'M1 7q0 12 7 0',null,5);
      }
      g.restore();
    }
  }
  if ((p.face==='focus'||p.face==='grin') && atlas.naturalWidth) {
    // Only the mouth changes. Hair, head volume, nose and gaze are from the owner's art.
    g.beginPath();g.ellipse(442,265,43,24,-.09,0,2*Math.PI);g.clip();
    g.fillStyle=skin;g.fillRect(394,236,96,57);
    if(p.face==='focus') g.drawImage(atlas,986,438,118,54,413,248,68,32);
    else g.drawImage(atlas,311,1012,162,114,406,237,78,54);
  }
  g.restore();
  g.strokeStyle=ink;g.lineWidth=5;g.stroke(outline);
  g.restore();
}

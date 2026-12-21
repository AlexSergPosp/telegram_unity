const ink = '#202c37';
function path(g, d, fill, stroke, width = 1) {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (stroke) { g.lineWidth = width; g.strokeStyle = stroke; g.stroke(p); }
}

function strip(g, points, color, width) {
  g.beginPath();
  for (const [x,y] of points) g.lineTo(x,y);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}

export function drawGrass(g,{ night, time, turf, world, stage }) {
  g.fillStyle = turf || (night ? '#368377' : '#80b950');
  g.fillRect(0,219,360,261);
  path(g,'M0 226H360V244H0ZM0 267H360V294H0ZM0 327H360V374H0ZM0 434H360V480H0Z',
    world ? '#235a532c' : '#325c2323');
  path(g,'M0 219H360V225L282 227L97 224L0 228Z M130 235H309L324 254L119 246Z',
    night ? '#18495599' : '#27543677');
  path(g,'M0 252H360 M76 252L15 302H357L333 252 M105 302Q178 347 268 302 M0 376H360',
    null, night ? '#a8d7c5' : '#f2f6d6', 2.45);
  path(g,'M0 480V359L33 371L19 374L81 397L71 400L197 437L169 442L360 468V480Z',
    night ? '#1425494a' : '#254e492f');
  // A few pairs of bent blades on the touchlines, with the same breeze as the pennant.
  for (const [x,y,k] of [[27,238,.45],[88,260,.35],[9,281,.6],[48,321,.66],
    [12,349,.84],[196,344,.53],[332,318,.73],[351,372,.88],[227,431,1],[86,454,1.1],
    [313,268,.48],[246,286,.35],[26,466,1.1],[346,455,1]]) {
    const wind = Math.sin(x + time * 3) * 1.2 + Math.cos(time * 4 - x / 45);
    g.save();
    g.translate(x,y);
    g.scale(k,k);
    path(g,'M-10 1L-2 -1L10 1L6 2H-7Z','#1a493447');
    g.transform(1,0,wind * -.18,1,0,0);
    path(g,'M-4 0L-7 -4Q-3 -4 -1 -1L1 -7L3 -1Q5 -4 8 -4L5 0',
      night ? '#5dae86' : '#a8d55a', night ? '#225256' : '#426c32', 1.3);
    g.restore();
  }
  for (const [x,y] of [[31,275],[60,309],[267,330],[329,281],[196,388],[226,271],[83,437],[302,457]]) {
    path(g,'M'+x+' '+y+'l8 -1l6 1l-4 1h-9Z m14 3l6 -1l-1 2Z',night?'#286759':'#5b993f');
  }
  if (world) {
    path(g,'M12 476V387M348 476V387',null,'#d6e5cc94',1.3);
    path(g,'M311 423l8 4l-8 4l-8 -4Z',stage>7?'#dbc88d60':'#c5dfcc40');
  }
}

function fence(g,{ night, boss, time, goalAge }) {
  g.fillStyle = night ? '#314957' : '#506877';
  g.fillRect(0,189,360,30);
  g.fillStyle = night ? '#455b6e' : '#6b8b92';
  g.fillRect(0,192,360,21);
  for (let x = 0; x < 360; x+=30) {
    strip(g,[[x,192],[x,215]],ink,.7);
  }
  for (const y of [189,217]) {
    strip(g,[[0,y],[360,y]],ink,4);
    strip(g,[[0,y],[360,y]],night ? '#72849c' : '#a9b8b4',2);
  }
  // Hand-painted flag tied to the rail at two points.
  const lift = 1.25 * Math.sin(time*4) - (goalAge < 1 ? 4*Math.sin(Math.PI*goalAge) : 0);
  const cloth = new Path2D('M11 188Q52 196 96 188L94 212Q57 '+(221+lift)+' 13 212Z');
  g.save();
  g.fillStyle = boss ? '#ab4957' : night ? '#6254a5' : '#385c8a';
  g.fill(cloth);
  g.strokeStyle = ink;
  g.lineWidth = 1.4;
  g.stroke(cloth);
  g.clip(cloth);
  g.translate(0,lift*.38);
  path(g,'M8 193L34 196L41 201L10 198Z M10 202L33 205L38 210L11 207Z M99 193L72 196L65 201L97 198Z M97 202L73 205L68 210L96 207Z','#f9edcf');
  path(g,'M53 194L56 200L64 201L58 206L59 214L53 210L46 214L48 206L42 201L50 200Z','#ffda65',ink,1);
  g.restore();
  for (const x of [11,96]) strip(g,[[x,186],[x+1,191]],'#ffeab4',1.8);
}

function goal(g,{ night, goalAge, point }) {
  // The knots move inward together, then spring back. All four edges stay attached.
  const depth = goalAge < .78 ? Math.sin(goalAge*18)*Math.exp(-goalAge*5.8)*22 : 0;
  const side = point?.x < 220 ? 1 : -1;
  const mesh = night ? '#e2f7ffab' : '#f2f4d2af';
  const back = night ? '#14274544' : '#163c313d';
  path(g,'M114 154H321V252L306 239H129L114 252Z',back);
  const knot = (i,j) => {
    const x = 129 + 177*i/12;
    const y = 166 + 73*j/6;
    if (!depth || !i || !j || i === 12 || j === 6) return [x,y];
    const weight = Math.exp(-(((x-point.x-side*10)/32)**2 + ((y-point.y+5)/27)**2));
    return [x+side*depth*weight, y-depth*.69*weight];
  };
  const grid = Array.from({length:7},(_,j)=>Array.from({length:13},(_,i)=>knot(i,j)));
  for (let j=0;j<=6;j++) {
    const y=154+98*j/6;
    strip(g,[[114,y],...grid[j],[321,y]],mesh,1);
  }
  for (let i=0;i<=12;i++) {
    strip(g,[[114+207*i/12,154],...grid.map(row=>row[i])],mesh,1);
  }
  for (const [d,size,inner] of [
    ['M113 153L129 166V239L113 252M129 239H306L322 252M322 153L306 166V239M129 166H306',4,2],
    ['M113 253V153H322V253',9,6],
  ]) {
    path(g,d,null,ink,size);
    path(g,d,null,night?'#d2e5ff':'#fffdf4',inner);
  }
  for (const x of [113,322]) {
    for(const y of [231,238]) strip(g,[[x-2,y],[x+2,y+1]],'#d95e49',2.4);
  }
}

function pennant(g,{ time, night }) {
  const y = Math.sin(time*5)*2;
  const edge = 358 + Math.cos(time*4)*1.8;
  strip(g,[[339,241],[339,194]],ink,3.3);
  strip(g,[[339,241],[339,194]],'#f5eada',1.4);
  path(g,`M339 195Q347 ${191+y} ${edge} ${197-y}Q352 ${201-y} 339 208Z`,
    night ? '#eda74a' : '#e45240',ink,1.2);
  strip(g,[[340,242],[352,244]],'#233e4144',2);
}

export function drawFrame(g,scene) {
  fence(g,scene);
  goal(g,scene);
  pennant(g,scene);
}

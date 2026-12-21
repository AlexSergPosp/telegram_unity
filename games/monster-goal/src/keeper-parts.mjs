// Rig coordinates follow the image, so the original monster's face stays intact.
export function geometry(image, width, height) {
  const w = Math.min(width * .45, height * .28 * image.naturalWidth / image.naturalHeight);
  return {w, h:w * image.naturalHeight / image.naturalWidth, x:width * .605, y:height * .53};
}

export function rotate(x,y,angle) {
  return {x:x*Math.cos(angle)-y*Math.sin(angle),y:x*Math.sin(angle)+y*Math.cos(angle)};
}

function piece(g,image,points,px,py,angle) {
  g.save();
  g.translate(px,py);g.rotate(angle);g.translate(-px,-py);
  g.beginPath();
  for (const [x,y] of points) g.lineTo(x,y);
  g.closePath();g.clip();
  g.drawImage(image,0,0,1,1);
  g.restore();
}

export function armPoint(opponent,side,angle) {
  const pivot={x:side<0?.31:.69,y:.48};
  const palm={x:side<0?opponent.left:opponent.right,y:opponent.y};
  const r=rotate(palm.x-pivot.x,palm.y-pivot.y,angle);
  return {x:pivot.x+r.x,y:pivot.y+r.y};
}

export function drawMonster(g,image,pose,opponent) {
  const {x,y,w,h,angle,armL,armR,legL,legR,squash,alpha}=pose;
  g.save();g.globalAlpha=alpha;
  g.translate(x,y);g.rotate(angle);g.scale(w*squash,h/squash);g.translate(-.5,-.83);
  equipment(g,opponent,true);
  const variant=opponent.src.replace('-lite.webp','.webp');
  const crab=variant.endsWith('/04.webp');
  const lo=crab?.25:0, hi=crab?.75:1;
  // Legs carry their own kick during the dive, then plant before the next shot.
  piece(g,image,[[lo,.68],[.5,.68],[.5,1],[lo,1]],.39,.70,legL);
  piece(g,image,[[.5,.68],[hi,.68],[hi,1],[.5,1]],.61,.70,legR);
  const mushroom=variant.endsWith('/10.webp');
  const top=mushroom?.245:0;
  const left=[[0,top],[.27,top],[.315,.33],[.35,.47],[.34,.555],[0,.555]];
  const right=left.map(([x,y])=>[1-x,y]);
  piece(g,image,left,.31,.48,armL);
  piece(g,image,right,.69,.48,armR);
  // Soft overlaps follow the shoulder, away from the face and shirt's main contour.
  const broad=crab||variant.endsWith('/09.webp');
  const core=mushroom?[[0,0],[1,0],[1,.245],[.73,.245],[.70,.39],[.785,.56],[.76,.7],
    [.65,.76],[.35,.76],[.24,.7],[.215,.56],[.30,.39],[.27,.245],[0,.245]]:
    [[.235,0],[.765,0],[.77,.35],[.785,.55],
    [broad?1:.76,.60],[broad?1:.76,.72],[.65,.76],[.35,.76],
    [broad?0:.24,.72],[broad?0:.24,.60],[.215,.55],[.23,.35]];
  piece(g,image,core,.5,.64,0);
  if(crab){
    piece(g,image,[[0,.55],[.27,.55],[.27,1],[0,1]],.5,.64,0);
    piece(g,image,[[.73,.55],[1,.55],[1,1],[.73,1]],.5,.64,0);
  }
  equipment(g,opponent);
  g.restore();
}

function polygon(g,points,fill,line=1.6) {
  g.beginPath(); points.forEach(([x,y])=>g.lineTo(x,y));g.closePath();
  g.fillStyle=fill;g.fill();g.lineWidth=line;g.strokeStyle='#292832';if(line)g.stroke();
}
function ellipse(g,x,y,rx,ry,fill,line=1.6) {
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=fill;g.fill();
  g.lineWidth=line;g.strokeStyle='#292832';if(line)g.stroke();
}
function line(g,points,color='#292832',width=1.6) {
  g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.lineWidth=width;g.strokeStyle=color;g.stroke();
}
function star(g,x,y,r,fill) {
  polygon(g,Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,d=r*(i%2?.45:1);return[x+Math.sin(a)*d,y-Math.cos(a)*d]}),fill,1.1);
}
function crest(g,kind,color) {
  if(kind==='bolt')polygon(g,[[2,-8],[-6,1],[-1,1],[-3,9],[6,-2],[1,-2]],color,1.1);
  else if(kind==='anchor'){
    ellipse(g,0,-6,2.4,2.4,color,1.2);line(g,[[0,-4],[0,7]],color,2);
    line(g,[[-7,1],[-5,6],[0,8],[5,6],[7,1]],color,2.2);line(g,[[-5,-1],[5,-1]],color,2);
  }else if(kind==='stripe')polygon(g,[[-8,-5],[8,3],[8,7],[-8,-1]],color,1);
  else if(kind==='cup'){
    polygon(g,[[-6,-7],[6,-7],[5,1],[2,3],[2,6],[6,7],[6,9],[-6,9],[-6,7],[-2,6],[-2,3],[-5,1]],color,1.1);
    line(g,[[-6,-4],[-10,-4],[-9,1],[-5,3]],color,1.5);line(g,[[6,-4],[10,-4],[9,1],[5,3]],color,1.5);
  }else if(kind==='snow'){
    for(let i=0;i<3;i++){g.save();g.rotate(i*Math.PI/3);line(g,[[-8,0],[8,0]],color,1.7);line(g,[[4,-3],[6,0],[4,3]],color,1.3);line(g,[[-4,-3],[-6,0],[-4,3]],color,1.3);g.restore()}
  }else if(kind==='whistle'){
    ellipse(g,-2,2,5,5,color);polygon(g,[[0,-1],[8,-5],[10,0],[3,5]],color);line(g,[[3,-1],[6,-2]],'#292832',1.4);
  }else if(kind==='shield'){
    polygon(g,[[-7,-8],[7,-8],[6,3],[0,9],[-6,3]],color);line(g,[[0,-5],[0,5]],'#292832',1.3);
  }else if(kind==='medal'){
    polygon(g,[[-6,-9],[0,-5],[6,-9],[3,0],[-3,0]],'#df5d4a');ellipse(g,0,3,6,6,color,1.4);star(g,0,3,3,'#fff5d3');
  }else star(g,0,0,8,color);
}
function equipment(g,opponent,behind=false) {
  if(!opponent?.boss && !opponent?.squad && !opponent?.captain)return;
  g.save();g.scale(.01,.01);
  const {hat,accent='#77b6ce',trim='#fff0be',rank=1}=opponent;
  if(behind){
    if(opponent.cape){
      polygon(g,[[34,38],[66,38],[83,84],[67,80],[50,88],[31,81],[17,84]],'#823c68',2);
      polygon(g,[[35,39],[29,77],[36,75],[41,39]],trim,0);
      polygon(g,[[64,39],[72,78],[77,79],[67,39]],trim,0);
    }
    g.restore();return;
  }
  // A badge belongs to the shirt. It stays below the face throughout dives.
  g.save();g.translate(50,59);
  if(opponent.captain){
    polygon(g,[[-21,-9],[21,-9],[20,10],[-20,10]],'#403151',1.7);
    line(g,[[-19,-5],[19,-5]],'#f3a739',2);
    star(g,0,0,10,'#ffde55');
  } else if(opponent.boss){
    polygon(g,[[-10,-11],[10,-11],[11,3],[0,13],[-11,3]],'#263b50',1.8);
    g.scale(.72,.72);crest(g,opponent.crest,trim);
  } else {
    polygon(g,[[-20,-7],[20,-7],[22,9],[-22,9]],accent,1.5);
    line(g,[[-19,-4],[19,-4]],trim,2.2);
    g.font='900 11px Tahoma,sans-serif';g.textAlign='center';g.fillStyle='#27313d';g.fillText(String(opponent.number),0,5);
  }
  g.restore();
  if(opponent.boss){
    // Distinct headwear attaches above the brows, away from eye and hand anchors.
    g.save();g.translate(50,(opponent.headY||0)*100);
    g.scale(opponent.hatScale||1,opponent.hatScale||1);
    if(hat==='mohawk'){
      polygon(g,[[-17,3],[-22,-14],[-10,-9],[-11,-25],[-1,-15],[7,-30],[10,-13],[23,-18],[19,2]],'#e85a52',1.9);
      line(g,[[-9,-5],[2,-10],[11,-6]],trim,2);
      polygon(g,[[18,0],[26,1],[27,22],[21,24]],'#34485b',1.6);
    }else if(hat==='winged'){
      polygon(g,[[-19,1],[-18,-6],[18,-6],[19,1]],'#254b83',1.6);
      for(const side of [-1,1]){
        g.save();g.scale(side,1);
        polygon(g,[[15,-1],[23,-17],[26,-8],[34,-13],[30,-3],[36,-1],[20,6]],'#f1d45e',1.7);g.restore();
      }
      g.save();g.translate(0,-6);g.scale(.75,.75);crest(g,'bolt','#f6df75');g.restore();
    }else if(hat==='officer'){
      polygon(g,[[-23,3],[-22,-8],[-12,-19],[15,-19],[24,-8],[23,3]],'#b1434c',1.9);
      polygon(g,[[-21,-2],[22,-2],[27,6],[7,10],[-22,6]],'#293b51',1.7);
      polygon(g,[[-21,-4],[22,-4],[22,0],[-21,0]],trim,1);
      star(g,0,-10,5,trim);
    }else if(hat==='helmet'){
      ellipse(g,0,1,19,8,accent,1.8);polygon(g,[[-17,1],[-15,-9],[-8,-15],[8,-15],[15,-9],[17,1]],accent,1.8);
      polygon(g,[[-3,-14],[3,-14],[4,1],[-4,1]],trim,1);polygon(g,[[-22,1],[22,1],[23,5],[-23,5]],accent,1.6);
    }else if(hat==='cap' || hat==='visor'){
      if(hat==='cap')polygon(g,[[-17,1],[-15,-9],[-4,-13],[12,-10],[17,1]],accent,1.8);
      polygon(g,[[-18,0],[17,0],[24,6],[10,8],[-17,4]],trim,1.7);
      if(hat==='cap')star(g,0,-5,4,trim);
    }else if(hat==='crown'){
      polygon(g,[[-18,2],[-22,-15],[-10,-9],[0,-21],[10,-9],[22,-15],[18,2]],accent,1.9);
      polygon(g,[[-18,-2],[18,-2],[18,4],[-18,4]],trim,1.4);
      for(const x of [-13,0,13])ellipse(g,x,-5,2,2,'#d45858',.8);
    }else if(hat==='admiral'){
      polygon(g,[[-25,3],[-18,-10],[-2,-7],[15,-14],[26,3],[16,8],[-16,7]],'#273b51',1.9);
      line(g,[[-21,2],[22,2]],trim,2.8);g.translate(0,-3);g.scale(.5,.5);crest(g,'anchor',trim);
    }else if(hat==='top'){
      polygon(g,[[-14,1],[-16,-20],[14,-20],[13,1]],'#293b4f',1.8);
      polygon(g,[[-15,-5],[14,-5],[14,1],[-15,1]],accent,1);
      ellipse(g,0,3,24,4,'#293b4f',1.8);
    }else if(hat==='sheriff'){
      polygon(g,[[-17,1],[-13,-17],[-2,-12],[11,-18],[17,1]],accent,1.8);
      polygon(g,[[-28,-2],[-16,3],[15,2],[29,-3],[26,4],[8,8],[-18,7],[-28,3]],trim,1.8);
      star(g,0,-3,5,'#ffe68d');
    }else if(hat==='headphones'){
      g.beginPath();g.ellipse(0,13,26,29,0,Math.PI,Math.PI*2);g.strokeStyle='#29313d';g.lineWidth=6;g.stroke();
      ellipse(g,-25,15,6,12,accent,1.7);ellipse(g,25,15,6,12,accent,1.7);
      line(g,[[-26,9],[-26,19]],trim,2);line(g,[[26,9],[26,19]],trim,2);
    }else if(hat==='antenna'){
      line(g,[[0,1],[0,-15]],'#2b3039',3);ellipse(g,0,-18,5,5,accent,1.5);
      line(g,[[-11,-12],[-14,-18]],trim,2);line(g,[[11,-12],[14,-18]],trim,2);
    }else if(hat==='goggles'){
      polygon(g,[[-26,-1],[26,-1],[26,6],[-26,6]],'#293c4d',1.5);
      ellipse(g,-10,2,10,6,accent,1.5);ellipse(g,10,2,10,6,accent,1.5);
      line(g,[[-16,0],[-9,-1]],'#fff5e3',1.8);line(g,[[5,0],[12,-1]],'#fff5e3',1.8);
    }else if(hat==='laurel' || hat==='champion'){
      for(const side of [-1,1])for(let i=0;i<5;i++){
        const x=side*(21-i*2),y=13-i*6;g.save();g.translate(x,y);g.rotate(side*(.2+i*.15));
        ellipse(g,0,0,4,7,hat==='champion'?'#edc857':'#8cad5b',1.2);g.restore();
      }
      if(hat==='champion'){polygon(g,[[-17,-9],[-15,-22],[-6,-16],[0,-27],[7,-17],[17,-22],[16,-8]],'#edc857',1.7);star(g,0,-14,4,'#fff7c8');}
    }
    g.restore();
    // Distinct captain's sash and small rank chevrons remain on the torso.
    g.save();g.translate(32,49);g.rotate(-.11);polygon(g,[[0,0],[8,1],[10,20],[3,20]],accent,1.3);
    for(let i=0;i<Math.min(3,1+Math.floor((rank-1)%10/4));i++)line(g,[[2,5+i*4],[5,7+i*4],[8,5+i*4]],trim,1.5);
    g.restore();
  }
  g.restore();
}

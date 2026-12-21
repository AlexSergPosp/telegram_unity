import { nearArm, farArm, leg, torso, face } from './striker-parts.mjs';
import { pose } from './striker-pose.mjs';

export class StrikerRig {
  constructor(node,reduced) {
    this.reduced=reduced;
    this.goalAt=-Infinity;
    this.special=false;
    this.variant=0;
    this.kicks=0;
    this.currentTime=0;
    this.original=new Image();
    this.original.src='./assets/art/striker/original.png';
    this.heads=new Image();
    this.heads.src='./assets/art/striker/heads.png';
    node.style.animation='none';

  }
  layout(width,height) {
    const clearance=Math.max(height*.13,width<=320?60:70);
    this.scale=Math.min(width*.485/1000,(height*.62-clearance)/1208);
    this.ground=height-clearance;
    this.origin={x:width*.222-295*this.scale,y:this.ground-1241*this.scale};
  }
  begin(manual) {
    this.entry=this.latest || pose(this.currentTime,null,this);
    this.startedAt=this.currentTime;
    this.power=this.special?1:manual?.87:.04;
    this.kicks++;
    this.variant=manual ? this.kicks%3 : 0;
  }
  boot(time,kickAge) {
    const p=pose(time,kickAge,this);
    const toe={x:p.ankle.x+114*Math.cos(p.angle)-33*Math.sin(p.angle),
      y:p.ankle.y+114*Math.sin(p.angle)+33*Math.cos(p.angle)};
    return {x:this.origin.x+toe.x*this.scale,y:this.origin.y+toe.y*this.scale};
  }
  juggle(time,radius) {
    const p=pose(time,null,this);
    const toe=this.boot(time,null);
    const toss=this.reduced?0:4*p.beat*(1-p.beat)*160*this.scale;
    return {x:toe.x+radius*.24,y:toe.y-radius-toss};
  }
  draw(g,time,kickAge) {
    if(!this.scale || !this.original.naturalWidth)return;
    this.currentTime=time;
    const p=pose(time,kickAge,this);
    this.latest=p;
    g.save();
    g.lineJoin=g.lineCap='round';
    g.translate(this.origin.x,this.origin.y);
    g.scale(this.scale,this.scale);
    leg(g,p.kickHip,p.knee,p.ankle,p.angle,false);
    leg(g,p.supportHip,p.supportKnee,p.support,0,true);
    g.translate(343+p.shift,p.hipY);
    g.rotate(p.lean);
    g.translate(-343,-746);
    farArm(g,p);
    torso(g);
    nearArm(g,p);
    face(g,this.original,this.heads,p);
    g.restore();
  }
}

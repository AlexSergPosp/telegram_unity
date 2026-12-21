import { keeperFrame } from './warmup.mjs';
import { geometry, rotate, armPoint, drawMonster } from './keeper-parts.mjs';

const clamp=t=>Math.min(1,Math.max(0,t));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
const fields=['x','y','w','h','angle','armL','armR','legL','legR','squash','alpha'];
const blend=(a,b,t)=>Object.fromEntries(fields.map(k=>[k,mix(a[k],b[k],t)]));

export class KeeperMotion {
  constructor(node,reduced) {
    this.node=node;
    this.image=node.querySelector('img');
    this.reduced=reduced;
    this.canvas=document.createElement('canvas');
    this.canvas.className='keeper-motion';
    node.appendChild(this.canvas);
    node.classList.add('has-motion');
    this.g=this.canvas.getContext('2d');
    this.reset();
  }

  reset() {
    this.shot=null;this.reaction=null;this.current=null;
    this.previousTime=null;this.guard=0;
    this.node.getAnimations().forEach(a=>a.cancel());
    this.node.style.transform='none';
    this.node.style.opacity='1';
  }

  rest(time,guard,box,width) {
    const breath=this.reduced?0:Math.sin(time*5.1);
    const shuffle=this.reduced?0:Math.sin(time*2.7);
    return {x:box.x+width*(guard*.045+shuffle*.009),y:box.y-box.h*.17+breath*.55,
      w:box.w,h:box.h,angle:guard*.035,armL:.045*breath,armR:-.045*breath,
      legL:-.035*shuffle,legR:.035*shuffle,squash:1+breath*.009,alpha:1};
  }

  catchPose(shot,opponent,box,width,height) {
    const side=shot.x<.605?-1:1;
    const low=shot.y>202/480;
    const angle=side*(low?.95:.22);
    const arm=side*(low?.32:.18);
    const armL=side<0?arm:-.21;
    const armR=side>0?arm:.21;
    const palm=armPoint(opponent,side,arm);
    const scale=low?1:.85;
    const local=rotate((palm.x-.5)*box.w*scale,(palm.y-.83)*box.h*scale,angle);
    return {x:shot.x*width-local.x,y:shot.y*height-local.y,w:box.w*scale,h:box.h*scale,angle,
      armL,armR,legL:side*(low?.23:.48),legR:side*(low?-.20:-.35),squash:1,alpha:1};
  }

  react(event,shot,time) {
    if (!this.current)return;
    this.reaction={event,shot,time,from:{...this.current}};
  }

  layout(width,height) {
    const dpr=Math.min(devicePixelRatio,3);
    if (this.width===width && this.height===height && this.ratio===dpr)return;
    this.width=width;this.height=height;this.ratio=dpr;
    this.canvas.width=Math.round(width*dpr);this.canvas.height=Math.round(height*dpr);
    this.canvas.style.width=width+'px';this.canvas.style.height=height+'px';
    this.canvas.style.left=-this.node.offsetLeft+'px';
    this.canvas.style.top=-this.node.offsetTop+'px';
    this.g.setTransform(dpr,0,0,dpr,0,0);
  }

  draw(time,shot,opponent,width,height,guard=0) {
    if(!width || !height || !this.image.naturalWidth || !opponent)return;
    this.layout(width,height);
    const image=keeperFrame(opponent,this.image);
    const box=geometry(image,width,height);
    if (opponent.strength) {
      const scale=1+(opponent.strength-100)*.002;
      box.w*=scale;box.h*=scale;
    }
    if (opponent.boss) {
      const headroom=height/width<1.17 ? .815 : .92;
      box.h*=headroom;
      box.w*=headroom;
    }
    const dt=this.previousTime===null?0:Math.max(0,Math.min(.08,time-this.previousTime));
    if(this.previousTime===null)this.guard=guard;
    this.guard+=(guard-this.guard)*(1-Math.exp(-dt*13));
    this.previousTime=time;
    const rest=this.rest(time,this.guard,box,width);
    let pose=rest;
    if (shot) {
      if (this.shot!==shot) {
        this.entry=this.current||rest;
        this.launchAt=null;
        this.shot=shot;this.reaction=null;
      }
      const age=Math.max(0,time-shot.time);
      if (!shot.charged) {
        // The keeper commits only once the ball has left the boot.
        const spring=this.reduced?0:Math.sin(Math.PI*clamp(age/.112)*.5);
        pose=blend(this.entry,rest,smooth(age/.112));
        pose.y+=spring*box.h*.035;
        pose.squash=1+spring*.055;
      } else {
        if(this.launchAt===null){
          this.entry=this.current||rest;this.launchAt=Math.min(time,shot.time+.128);
        }
        const direction=shot.goal?{...shot,x:shot.x<.605?294/360:157/360}:shot;
        const target=this.catchPose(direction,opponent,box,width,height);
        const travel=Math.max(.018,shot.time+.344-this.launchAt);
        const p=smooth((time-this.launchAt)/travel);
        pose=blend(this.entry,target,p);
        if (!this.reduced && shot.y<202/480)pose.y-=Math.sin(Math.PI*p)*box.h*.08;
      }
    } else if (this.reaction) {
      const {from,event,shot:hit,time:at}=this.reaction;
      const age=time-at;
      const side=(hit.x<.605?-1:1)*(event.goal?-1:1);
      const t=clamp(age/(event.goal?.58:.30));
      const recovery=smooth((t-.17)/.83);
      pose=blend(from,rest,recovery);
      const recoil=Math.sin(Math.PI*t)*Math.exp(-t*2);
      if (event.goal) {
        pose={...from,x:from.x+side*width*.033*t,y:from.y+box.h*.15*t*t,
          angle:from.angle+side*.32*t,alpha:1-smooth(t),squash:1};
      } else if (!this.reduced) {
        pose.x+=side*recoil*box.w*(event.meteor?.15:.08);
        pose.y+=recoil*box.h*.025;
        pose.squash=1+recoil*.075;
      }
      if(t>=1 && !event.goal){this.reaction=null;this.shot=null;}
    } else this.shot=null;
    this.current=pose;
    const g=this.g;
    g.clearRect(0,0,width,height);
    // Shadow stays on the turf as the monster's body rises and dives.
    const airborne=clamp((box.y-pose.y-box.h*.17)/(box.h*.45));
    g.globalAlpha=pose.alpha;
    g.fillStyle='#102a375c';
    g.beginPath();g.ellipse(mix(box.x,pose.x,.52),box.y+2,
      box.w*(.27-.09*airborne),box.h*.025,0,0,Math.PI*2);g.fill();
    g.globalAlpha=1;
    drawMonster(g,image,pose,opponent);
  }
}


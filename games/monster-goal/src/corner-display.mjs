import { FOCUS_BONUS, FOCUS_SECONDS } from './campaign.mjs';
import { shortAmount } from './amount.mjs';
import { cornerPoint } from './aim.mjs';
import { cornerCoins, POWER_TAPS } from './corners.mjs';
import { drawIcon } from './icons.mjs';

const ink='#271937', cream='#fffadb', yellow='#ffdf45';
const clip=t=>Math.max(0,Math.min(1,t));
function disc(g,r,color,line=2) {
  g.beginPath();
  g.arc(0,0,r,0,2*Math.PI);
  g.fillStyle=color;
  g.fill();
  g.lineWidth=line;
  g.strokeStyle=ink;
  if(line) g.stroke();
}

function text(g,s,x,y,size,color=cream) {
  g.textAlign='center';
  g.textBaseline='middle';
  g.font='1000 '+size+'px Tahoma, Arial, sans-serif';
  g.strokeStyle=ink;
  g.lineWidth=3.8;
  g.strokeText(s,x,y);
  g.fillStyle=color;
  g.fillText(s,x,y);
}

function star(g,x,y,r,lit,angle=0) {
  g.save();
  g.translate(x,y);
  g.rotate(angle);
  g.beginPath();
  for(let i=0;i<10;i++) {
    const a=i*Math.PI/5;
    const d=r*(i%2 ? .51 : 1);
    g.lineTo(d*Math.sin(a),-d*Math.cos(a));
  }
  g.closePath();
  g.fillStyle=lit?yellow:'#687886';
  g.strokeStyle=ink;
  g.lineWidth=2;
  g.fill();
  g.stroke();
  g.clip();
  g.fillStyle=lit?'#ff9228':'#42566a';
  g.fillRect(-r,r*.24,r*2,r);
  if (lit) {
    g.beginPath();g.moveTo(-r*.54,-r*.18);g.lineTo(-r*.13,-r*.22);g.lineTo(0,-r*.55);
    g.lineWidth=1.8;g.strokeStyle='#fff9be';g.stroke();
  }
  g.restore();
}

function bullseye(g,corners,t,locked) {
  const progress=corners.remaining;
  const scale=locked ? .91 : 1+.04*Math.sin(t*6);
  g.scale(scale,scale);
  disc(g,17,locked?'#008460':'#25375b',2.5);
  g.beginPath();
  g.arc(0,0,15.25,-Math.PI/2,Math.PI*(progress*2-.5));
  g.lineWidth=2.8;
  g.strokeStyle=progress<.25?'#ff8740':'#fff8c7';
  g.stroke();
  star(g,0,0,13,true,.12*Math.sin(t*4.8));
}

export class CornerDisplay {
  constructor(reduced) {
    this.reduced=reduced;
    this.icons=['coin','bolt'].map(id=>{
      const c=document.createElement('canvas');
      c.width=c.height=48;
      drawIcon(c,id);
      return c;
    });
  }
  hit({precision,goal},shot,time,streak) {
    this.contact={x:shot.x,y:shot.y,time};
    if(precision.kind!=='none') this.feedback={...precision,goal,x:shot.x,y:shot.y,time,streak};
  }
  draw(g,match,w,h,now,shot,pending) {
    const {corners,state}=match;
    if(state.mode==='complete')return;
    const k=w/360;
    const t=this.reduced?0:now;
    const aim=shot?.aim??pending;
    const info=this.feedback;
    const age=info ? now-info.time : Infinity;
    g.save();
    g.lineJoin=g.lineCap='round';
    if(match.canShoot) {
      for(const index of corners.choice?[0,1]:[corners.target]){
        const p=cornerPoint(index);
        // A new target may land directly on the saved ball. Reveal it after the rebound.
        const overlap=this.contact?.x===p.x && this.contact.y===p.y;
        if(overlap && now-this.contact.time<.115)continue;
        g.save();
        g.translate(p.x*w,p.y*h);
        g.scale(k,k);
        if(aim!==null && aim!==index)g.globalAlpha=.51;
        if(shot?.aim===index && shot.charged) {
          // Let the ball and catching hand read through the selected target.
          g.strokeStyle=yellow;
          g.lineWidth=2.4;
          g.beginPath();
          for(let i=0;i<4;i++) {
            const a=i*Math.PI/2;
            g.moveTo(19*Math.cos(a-.38),19*Math.sin(a-.38));
            g.arc(0,0,19,a-.38,a+.38);
          }
          g.stroke();
          g.restore();
          continue;
        }
        if(!corners.choice) bullseye(g,corners,t,aim===index);
        else {
          const scale=1+.035*Math.sin(t*5+index*3);
          g.scale(scale,scale);
          disc(g,16,index?'#ed5524':'#fff4bd');
          g.drawImage(this.icons[index],-16,-16,32,32);
          const bonus=index ? '+'+shortAmount(Math.round(match.stats.manualDamage*POWER_TAPS))+' урона' :
            '+'+shortAmount(cornerCoins(state.zone))+' мон.';
          text(g,bonus,index?-11:0,25,bonus.length>12?10:12,index?'#fff6dc':yellow);
        }
        g.restore();
      }
    }
    const cx=w*.5;
    const cy=h-19*k;
    g.save();
    g.translate(cx,cy);
    g.scale(k,k);
    const active=state.mode==='boss' && state.focus>0;
    const boost=active ? '+'+FOCUS_BONUS+'% · '+state.focus.toFixed(1).replace('.',',')+' с' : '★ +'+FOCUS_BONUS+'% НА '+FOCUS_SECONDS+' С';
    const label=state.mode==='boss' && !corners.choice ? boost : ['БЕЙ ПО ЗВЕЗДЕ','ЕЩЁ 2 ЗВЕЗДЫ','ЕЩЁ 1 ЗВЕЗДА','ВЫБЕРИ УГОЛ'][corners.streak];
    const notice=age<.82 && info.kind!=='star';
    const detail=!notice ? label : info.kind==='miss' ? (info.goal?'ГОЛ!':'МИМО ЗВЕЗДЫ') :
      info.kind==='coins' ? '+'+info.coins+' МОН.' : 'МОЩНЫЙ УДАР!';
    text(g,detail,0,-18,detail.length>13?11:12,notice&&info.kind==='miss'?'#ffbd93':corners.choice||active?yellow:cream);
    for(let i=0;i<3;i++){
      const pulse=!this.reduced && i+1===info?.streak && age>.27 && age<.54;
      star(g,(i-1)*24,1,11+(pulse?3*Math.sin((age-.27)*Math.PI/.27):0),i<corners.streak);
    }
    g.restore();
    if(!this.reduced && info?.kind==='star' && age<.34){
      const u=clip(age/.34);
      const x=(info.x*w+(info.x>.61?-14:14)*k)*(1-u)+(cx+(info.streak-2)*24*k)*u;
      const y=(info.y*h-26*k)*(1-u)+cy*u;
      star(g,x+34*Math.sin(u*Math.PI)*k,y-23*k*Math.sin(u*Math.PI),k*(15-u*4),true,u*2*Math.PI);
    }
    g.restore();
  }
}

import { shortAmount } from './amount.mjs';
import { drawIcon } from './icons.mjs';

// Each goal has a short visual receipt. Awarding coins stays synchronous in Match.
let hideIncome;
export function showReward(nodes, shot, event, reduced) {
  clearTimeout(hideIncome);
  nodes.income.textContent = '+' + shortAmount(event.reward);
  nodes.income.toggleAttribute('data-long', nodes.income.textContent.length > 4 || nodes.coins.textContent.length + nodes.income.textContent.length > 6);
  nodes.income.hidden = false;
  hideIncome = setTimeout(() => { nodes.income.hidden = true; }, 1500);
  if (reduced) return;
  nodes.income.animate([{transform:'scale(.75)'},{transform:'scale(1.24)'},{transform:'scale(1)'}],
    { duration:300, easing:'ease-out' });
  const wallet = nodes.coins.closest('.wallet');
  const icon = wallet.querySelector('canvas');
  const target = icon.getBoundingClientRect();
  const pitch = nodes.pitch.getBoundingClientRect();
  const game = nodes.pitch.parentElement;
  const view = game.getBoundingClientRect();
  const startX = pitch.left + shot.x*pitch.width - view.left;
  const startY = pitch.top + shot.y*pitch.height - view.top - (event.goal ? pitch.width*.058 : 0);
  const endX = target.left + target.width/2 - view.left;
  const endY = target.top + target.height/2 - view.top;
  const size = pitch.width*.062;
  const count = event.boss ? 5 : Math.min(event.reward,3);
  for (let i=0; i<count; i++) {
    const coin = icon.cloneNode(false);
    coin.removeAttribute('data-icon');
    coin.className = 'prize';
    coin.style.width = size+'px';
    drawIcon(coin,'coin');
    game.appendChild(coin);
    const arc = pitch.width*(.08+.043*i);
    const frames = Array.from({length:19},(_,j)=>{
      const t=j/18;
      const p=t*t;
      const x=startX+(endX-startX)*p - arc*4*t*(1-t);
      const y=startY+(endY-startY)*(.46*t+.54*p);
      const scale = Math.min(1,t*9);
      const spin = .24+.76*Math.abs(Math.cos(t*10));
      return {transform:'translate('+(x-size/2)+'px,'+(y-size/2)+'px) scale('+spin*scale+','+scale+')'};
    });
    const arcMotion=coin.animate(frames,{duration:360,delay:(event.goal ? 70 : 0)+i*41,fill:'both'});
    arcMotion.onfinish=arcMotion.oncancel=()=>coin.remove();
  }
  icon.animate([{transform:'scale(1)'},{transform:'scale(1.33) rotate(15deg)'},{transform:'scale(1)'}],
    {delay:360,duration:230});
}

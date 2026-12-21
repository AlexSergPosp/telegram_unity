import { MATCHES } from './league.mjs';
import { VENUES } from './stadium.mjs';
import { chapter, local, bossTip } from './campaign.mjs';
import { BOSSES } from './champions.mjs';
import { drawMonster } from './keeper-parts.mjs';
import { paintAtlas } from './map-art.mjs';

const venues=VENUES.flat();
function portrait(canvas, boss) {
  const image=new Image();
  image.onload=()=>{
    const w=Math.min(218,180*image.naturalWidth/image.naturalHeight);
    const h=w*image.naturalHeight/image.naturalWidth;
    drawMonster(canvas.getContext('2d'),image,{x:120,y:244-h*.17,w,h,
      angle:0,armL:0,armR:0,legL:0,legR:0,squash:1,alpha:1},boss);
  };
  image.src=boss.src;
}

function schedule(match,nodes,page) {
  const {zone,highest}=match.state;
  const body=nodes['sheet-body'];
  const boss=BOSSES[page];
  const start=page*10+1;
  const last=start+9;
  nodes['sheet-title'].textContent=MATCHES[Math.floor(page/10)].name;
  const rounds=Array.from({length:10},(_,i)=>{
    const n=start+i;
    const current=n===zone;
    const done=n<highest;
    const locked=n>highest || current || done && n===last || match.onMap || !match.canShoot;
    const hint=current?'Здесь':n===last?'Босс':done?'✓':'';
    return `<button data-zone="${n}" class="${current?'current':done?'done':''} ${n===last?'boss':''}"
      ${locked?'disabled':''}>${local(n)}<span style="pointer-events:none">${hint}</span></button>`;
  }).join('');
  body.innerHTML=`<div class="select-ground">
    <button data-step="-1" aria-label="Предыдущая площадка" ${page===0?'disabled':''}>‹</button>
    <b>${venues[page]}</b>
    <button data-step="1" aria-label="Следующая площадка" ${page===19?'disabled':''}>›</button>
  </div>
  <div class="fixture"><canvas width="240" height="256"></canvas>
    <div><small>Босс уровня ${local(last)}</small><strong>${boss.name}</strong>
      <small>${bossTip(last)}</small></div>
  </div>
  <div class="zone-list rounds">${rounds}</div>
  <div class="atlas-footer"><small>${match.onMap?'Площадки чемпионата':highest===1 && page===0?'Забей 10 голов, чтобы открыть уровень 2':start>highest?'Пройди предыдущие уровни':'Выбери пройденный уровень для тренировки'}</small>
    <button class="sheet-button subtle" data-atlas>К карте</button></div>`;
  portrait(body.querySelector('canvas'),boss);
  body.querySelectorAll('[data-step]').forEach(button=>{
    button.onclick=()=>schedule(match,nodes,page+Number(button.dataset.step));
  });
  body.querySelector('[data-atlas]').onclick=()=>showLeague(match,nodes);
}

function destinations(state) {
  const {highest,mode}=state;
  const final=mode==='complete';
  const won=highest>100 || mode==='intermission';
  return [...MATCHES.map(x=>x.name),'Чемпионат мира','Космическая лига'].map((name,i)=>{
    const cleared=i===0?won:i===1&&final;
    const current=i===(won?1:0) && !cleared;
    const open=cleared || current;
    const detail=cleared?'Кубок взят · 100/100':current?
      mode==='intermission'?'Открыт · 100 уровней':'Уровень '+local(highest)+' из 100':
      i===1?'Выиграй кубок двора':'В планах';
    return `<button class="destination ${cleared?'won':current?'current':''}" data-world="${i}"
      ${open?'':'disabled'}>${name}<small>${detail}</small></button>`;
  }).join('');
}

export function showLeague(match,nodes) {
  const {state}=match;
  const final=state.mode==='complete';
  const halfway=state.mode==='intermission';
  const title=final?'Оба кубка твои!':halfway?'Кубок двора твой!':'Карта чемпионатов';
  const page=chapter(state.highest);
  const body=nodes['sheet-body'];
  nodes.sheet.dataset.panel='atlas';
  nodes['sheet-title'].textContent=title;
  nodes['close-sheet'].hidden=match.onMap;
  const footer=final?
    '<strong>200 уровней · 20 боссов</strong><small>Чемпион двора и страны</small><button class="sheet-button" data-again>Новый турнир</button>':
    halfway?'<strong>Впереди чемпионат страны</strong><small>Команда, монеты и приёмы остаются с тобой.</small><button class="sheet-button" data-continue>На стадион!</button>':
    `<strong>${venues[page]}</strong><small>Босс на уровне ${local(page*10+10)} · ${BOSSES[page].name}</small>
      <button class="sheet-button" data-schedule>Уровни ${local(page*10+1)}–${local(page*10+10)}</button>`;
  body.innerHTML=`<div class="atlas"><canvas width="960" height="1068" aria-hidden="true"></canvas>${destinations(state)}</div>
    <div class="atlas-footer">${footer}</div>`;
  paintAtlas(body.querySelector('canvas'),match.onMap);
  body.querySelectorAll('[data-world]:enabled').forEach(btn=>{
    const first=10*Number(btn.dataset.world);
    btn.onclick=()=>schedule(match,nodes,Math.max(first,Math.min(page,first+9)));
  });
  const fixtures=body.querySelector('[data-schedule]');
  if(fixtures)fixtures.onclick=()=>schedule(match,nodes,page);
  const again=body.querySelector('[data-again]');
  if(again)again.onclick=()=>{
    body.innerHTML=`<div class="atlas-footer"><strong>Начать с первого уровня?</strong>
      <small>Новая команда начнёт без монет и улучшений.</small>
      <button data-atlas class="sheet-button">Сохранить кубки</button>
      <button class="sheet-button subtle" data-restart>Да, начать заново</button></div>`;
    body.querySelector('[data-atlas]').onclick=()=>showLeague(match,nodes);
  };
  if(!nodes.sheet.open)nodes.sheet.showModal();
  nodes.sheet.scrollTop=0;
}

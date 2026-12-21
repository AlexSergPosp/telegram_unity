import { shortAmount as fmt } from './amount.mjs';
import { TEAM, quote, teamStats } from './league.mjs';
import { STRIKER_STEPS, WING_STEPS, strikerSkill, wingSkill } from './training.mjs';

const firstPair = TEAM.slice(0,2);

export function createTeam(container) {
  container.innerHTML = TEAM.map(({id,name}, i) =>
    `<div class="player" data-player="${id}">
      <button class="train" data-buy="${id}" ${i<2 ? 'data-train="'+id+'"' : ''} type="button">
        <span class="face face-${i}"><b></b></span>
        <span class="lesson"><span class="lesson-name"><strong>${name}</strong><span class="volley" hidden></span></span><em></em></span>
        <small class="technique"></small>
        <span class="pay"><b></b><span><canvas width="48" height="48" data-icon="coin" aria-hidden="true"></canvas><i></i></span></span>
      </button>
      <div class="details">
        <small class="training-note" hidden></small>
        <small class="extra"></small>
        <button class="perk" data-perk="${id}" hidden></button>
      </div>
    </div>`).join('');
}

const progression = {striker:STRIKER_STEPS, wing:WING_STEPS};

function advanceText(id,step) {
  const stages = progression[id];
  const before = stages[stages.indexOf(step)-1];
  if (id === 'wing') {
    if (!before.interval) return ['Второй мяч', 'Залп каждый '+step.interval+'-й удар'];
    if (!before.precision && step.precision) return ['Звезда ускорит залп', 'Звезда приближает залп на удар'];
    return [step.interval===2?'Залп через удар':'Залп каждый '+step.interval+'-й', 'Залп каждый '+step.interval+'-й удар'];
  }
  if (!before.hits) return ['Метеор ×'+step.power, 'После '+step.hits+' ударов тапни по полю'];
  if (!before.precision && step.precision) return ['Звезда +2 заряда','Звезда даёт 2 заряда'];
  if (step.refund !== before.refund) return ['Гол вернёт 2 заряда','Гол Метеором вернёт 2 заряда'];
  if (step.hits !== before.hits) return ['Заряд за '+step.hits,'Готов за '+step.hits+' ударов'];
  return ['Метеор ×'+step.power,'Усиленный удар стал мощнее'];
}

function milestone(id,level) {
  const step=progression[id].find(s=>s.level>level);
  if(!step) return null;
  const [short,detail]=advanceText(id,step);
  return {level:step.level, label:'Ур. '+step.level+' · '+short, detail};
}

export function trainingStatus(id, level, includeNext = true) {
  const current = id==='striker' ? strikerSkill(level) : wingSkill(level);
  const info = [];
  if (current.hits) {
    info.push('Метеор ×'+current.power+' за '+current.hits+' зарядов');
    if (current.precision) info.push('Звезда +2');
    if (current.refund) info.push('Гол Метеором +'+current.refund);
  } else if (current.interval) {
    info.push('Залп каждый '+current.interval+'-й удар');
    if (current.precision && current.interval>2) info.push('Звезда ускоряет залп');
  }
  const next = milestone(id,level);
  if (includeNext && next) info.push(next.label);
  return info.join(' · ');
}

export function paintTraining(match, nodes, quantity, perkLabel) {
  const {state, stats} = match;
  const bulk = nodes.bench.querySelector('.pack');
  bulk.hidden = quantity===1 && !firstPair.some(({id})=>state.players[id].level>=15);
  bulk.textContent = quantity===Infinity ? 'Макс' : '×'+quantity;
  bulk.setAttribute('aria-pressed',String(quantity!==1));
  bulk.setAttribute('aria-label','Покупка '+bulk.textContent+'. Выбрать '+(quantity===1?'×10':'×1'));
  let available = false;
  let action = '';
  for (const player of TEAM) {
    const {id,name} = player;
    const row = nodes.team.querySelector('[data-player="'+id+'"]');
    const member = state.players[id];
    const {level} = member;
    const striker = id === 'striker';
    const offer = quote(player,level,quantity,state.coins);
    const {cost,count} = offer.count ? offer : quote(player,level,1,state.coins);
    const button = row.querySelector('.train');
    const after = teamStats({...state,players:{...state.players,[id]:{...member,level:level+count}}});
    const effect = button.querySelector('em');
    const aim = button.querySelector('.technique');
    const badge = button.querySelector('.face b');
    badge.textContent = level || (striker ? 'Тап' : 'Авто');
    badge.toggleAttribute('data-level',level>0);
    badge.classList.toggle('large',level>99);
    if (id==='wing') {
      const cue = button.querySelector('.volley');
      cue.hidden = !match.assistInterval;
      cue.textContent = state.assistWait ? 'До залпа '+(state.assistWait+1) : 'Залп!';
      cue.title = 'До второго мяча осталось ударов — '+(state.assistWait+1);
    }
    const key = striker ? 'manualDamage' : 'autoDps';
    const preview = fmt(stats[key])===fmt(after[key]) ? '+'+fmt(after[key]-stats[key]) : fmt(stats[key])+' → '+fmt(after[key]);
    effect.textContent = (striker?'За тап ':'Авто/с ') + preview;
    effect.title = preview;
    const next = progression[id] && milestone(id,level);
    const perk = player.perks[member.perks];
    const unlocked = perk && level >= perk.level;
    const lesson = !perk ? 'Все приёмы изучены' : 'Ур. '+perk.level+' · '+(perk.skill ? 'Прессинг · Авто ×2' : perkLabel(perk,player));
    const note = row.querySelector('.training-note');
    note.textContent = progression[id] ? trainingStatus(id,level,false) : '';
    note.hidden = !note.textContent || id==='wing' && !next;
    const extra = row.querySelector('.extra');
    extra.textContent = lesson;
    extra.hidden = !progression[id] || Boolean(unlocked);
    const learn = row.querySelector('.perk');
    learn.hidden = !unlocked;
    if (unlocked) {
      learn.textContent = perkLabel(perk,player)+' · '+fmt(perk.cost)+' мон.';
      learn.setAttribute('aria-label',name+'. Изучить '+learn.textContent);
      learn.disabled = state.coins < perk.cost || match.onMap;
      if (!learn.disabled) action = 'Новый приём';
    }
    const promote = next && level + count >= next.level;
    aim.textContent = next?.label ?? (striker?'Метеор ×'+match.meteorPower:id==='wing'?'Залп через удар':
      unlocked ? 'Доступен приём' : lesson);
    aim.title = note.textContent || lesson;
    button.classList.toggle('rise', Boolean(promote));
    button.querySelector('.pay b').textContent = !striker && !level ? 'Позвать' : promote && level ? 'Открыть' : 'Усилить';
    button.querySelector('.pay i').textContent = fmt(cost);
    button.querySelector('.pay i').classList.toggle('tight',fmt(cost).length>5);
    button.dataset.pack = String(quantity);
    if (quantity!==1) button.querySelector('.pay b').textContent = '+' + count + ' ур.';
    if (!count) {
      effect.textContent = (striker?'За тап ':'Авто/с ')+fmt(stats[key]);
      button.querySelector('.pay b').textContent = 'Макс.';
      button.querySelector('.pay i').textContent = '—';
    }
    button.disabled = !count || state.coins < cost || match.onMap;
    button.style.setProperty('--funds', (cost ? Math.min(1,state.coins / cost) : 1)*100+'%');
    available ||= !progression[id] && !button.disabled;
    button.title = count ? name+' · +'+count+' ур. · '+cost+' мон.' : name+' · максимум';
    const cue = id==='wing' && match.assistInterval ? '. До залпа ударов ' + (state.assistWait+1) : '';
    button.setAttribute('aria-label', button.title + ', уровень ' + level + '. ' + effect.textContent + '. ' + aim.textContent + cue);
  }
  const open = nodes.bench.classList.contains('open');
  nodes.expand.title = action || 'Все игроки и приёмы';
  nodes.expand.setAttribute('aria-label',open?'Закрыть улучшения и вернуться к матчу':'Открыть улучшения команды');
  nodes.expand.classList.toggle('affordable',available || Boolean(action));
  nodes.expand.classList.toggle('new-perk',Boolean(action));
}

export function purchaseCaption(match, id, perk, previous) {
  const {level} = match.state.players[id];
  const name=TEAM.find(p=>p.id===id).name;
  if (perk) return ['Приём изучен', name, 'training', 1.25];
  const steps = progression[id];
  const learned = steps?.filter(s=>s.level>previous && s.level<=level);
  if (learned?.length) {
    const title = id==='striker' ? 'Метеор ×'+match.meteorPower : 'Рыжий';
    const detail = learned.length===1 ? advanceText(id,learned[0])[1] :
      id==='striker' ? 'Для заряда нужно '+match.meteorHits+' ударов' : 'Каждый '+match.assistInterval+'-й удар';
    return [title, detail, 'learned', 2];
  }
  const effect=id==='striker' ? 'За тап '+fmt(match.stats.manualDamage) : 'Автоурон '+fmt(match.stats.autoDps)+'/с';
  return [name+' · Ур. '+level, effect, 'training', 1.25];
}

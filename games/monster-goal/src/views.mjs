import { shortAmount } from './amount.mjs';
import { BOSS_TIME, GOALS, SKILLS } from './league.mjs';
import { paintTraining } from './training-view.mjs';
import { SQUADS, BOSSES } from './champions.mjs';
import { bossTip, chapter, local, worldName, TRAINING_REWARD, keeperRank, keeperSlot } from './campaign.mjs';

const formatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
const compact = new Intl.NumberFormat('ru-RU', { notation: 'compact', maximumFractionDigits: 1 });
const format = value => (value >= 10000 ? compact : formatter).format(value);
export const opponents = [...SQUADS.flat(),...BOSSES];
const colors=['#ffcf56','#85d6d1','#f5997c','#a3db78','#b4b4fc','#fda2ba','#f3b865','#65cdff','#ccdb75','#f8df77'];
const variants=new Map();

export function opponentFor(match) {
  const {mode, zone} = match.state;
  if (mode === 'boss' || match.onMap) return BOSSES[chapter(zone)];
  const pool = SQUADS[match.level];
  const slot = keeperSlot(match.state);
  // Each level has ten distinct visitors, with a different opening pair in each ground.
  const step = [1,5,7,11][chapter(zone)%4];
  const key=zone*10+slot;
  if(!variants.has(key)){
    const original=pool[(zone*5 + chapter(zone)*3 + slot*step)%pool.length];
    const rank=keeperRank(match.state);
    variants.set(key,{...original, strength:rank, captain:slot===9 && rank>100,
      accent:colors[chapter(zone)%10]});
  }
  return variants.get(key);
}

function perkLabel(perk, player) {
  if (perk.skill) return SKILLS[perk.skill] + ' · Авто ×2 на 30 с';
  if (perk.share) return 'К тапу 5% автоурона';
  if (perk.team) return 'Вся команда ×1,25';
  return (player.dps ? 'Автоурон' : 'Сила Лёхи') + ' ×' + format(perk.factor);
}

function paintProgress({state,bossPractice}, nodes) {
  const { mode, zone, goals, remaining, highest } = state;
  const track = nodes.progress;
  nodes['match-index'].textContent = mode === 'practice' ? 'Тренировка · ' + local(zone) : worldName(zone) + ' · ' + local(zone) + '/100';
  if (track.dataset.mode !== mode) {
    track.dataset.mode = mode;
    track.innerHTML = '<i></i>'.repeat(mode === 'warmup' ? GOALS : 1);
  }
  if (mode === 'warmup') {
    for (const [index, segment] of Array.from(track.children).entries()) {
      segment.classList.toggle('scored', index < goals);
    }
    nodes['round-label'].textContent = goals + '/' + GOALS + ' голов';
  } else if (mode === 'boss') {
    track.firstElementChild.style.transform = 'scaleX(' + remaining/BOSS_TIME + ')';
    nodes['round-label'].textContent = state.transition ? 'Победа!' : 'Босс · ' + Math.ceil(remaining) + ' с';
  } else {
    nodes['round-label'].textContent = bossPractice ? 'Монеты ×' + TRAINING_REWARD(zone) : mode === 'practice' ? worldName(highest) + ' · ' + local(highest) : 'Кубок твой!';
  }
}

function paintNumber(node, value) {
  const label = node.id === 'coins' && value < 1000000 ? formatter.format(value) : shortAmount(value);
  if (node.textContent === label) return;
  node.textContent = label;
  node.toggleAttribute('data-long', label.length > 4);
  node.toggleAttribute('data-wide', label.length > 6);
}

export function paint(match, nodes, quantity) {
  const { state, stats } = match;
  const { mode, zone } = state;
  nodes.pitch.dataset.level = match.level;
  nodes.pitch.dataset.mode = mode;
  paintNumber(nodes.coins, state.coins);
  paintNumber(nodes['manual-rate'], stats.manualDamage);
  paintNumber(nodes['auto-rate'], stats.autoDps);
  paintProgress(match, nodes);
  const keeper = opponentFor(match);
  nodes['keeper-name'].textContent = (keeper.captain?'★ ':'') + keeper.name;
  nodes.pitch.classList.toggle('captain',Boolean(keeper.captain));
  nodes['health-fill'].style.transform = 'scaleX(' + state.hp / match.maxHp + ')';
  nodes['health-fill'].previousElementSibling.style.transform = nodes['health-fill'].style.transform;
  nodes['health-label'].textContent = formatter.format(state.hp) + ' / ' + formatter.format(match.maxHp);
  nodes['pitch-hint'].textContent = mode === 'boss' ? bossTip(zone) : '';
  nodes['pitch-hint'].hidden = mode !== 'boss' || Boolean(state.transition);
  nodes.rematch.hidden = mode !== 'practice';
  nodes.rematch.disabled = !match.canReplayBoss;
  nodes.rematch.textContent = (state.highest % 10 ? 'Вернуться · Уровень ' : 'Реванш · Босс ') + local(state.highest);
  const aim = match.corners.choice ? '1 — монеты, 2 — усиленный удар.'
    : 'Углы от 1 до 4, слева направо, начиная сверху. Звезда в углу ' + (match.corners.target+1) +
      '. В серии ' + match.corners.streak + ' из 3.';
  nodes.arena.setAttribute('aria-label', (match.charged ? 'Метеор готов. ' : 'Ударить по мячу. ') + aim);
  nodes.arena.tabIndex = match.onMap ? -1 : 0;
  nodes.arena.setAttribute('aria-disabled', String(match.onMap));
  for (const [skill, name] of Object.entries(SKILLS)) {
    const button = nodes[skill];
    button.hidden = !match.learned(skill);
    if (button.hidden) continue;
    const seconds = Math.ceil(state.skills[skill]);
    button.disabled = seconds > 0;
    const active = seconds > 570;
    const timer = Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0');
    button.classList.toggle('active',active);
    button.querySelector('span').textContent = active ? (seconds-570) + ' с' : seconds ? timer : 'на 30 с';
    button.title = name + ' · Автоурон ×2 на 30 с';
    button.setAttribute('aria-label',button.title + (active ? ', осталось ' + (seconds-570) + ' с' :
      seconds ? ', снова через ' + timer : ', включить'));
  }
  paintTraining(match, nodes, quantity, perkLabel);
}


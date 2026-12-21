import { showKeeper, preloadKeepers } from './warmup.mjs';
import { showLeague } from './world-map.mjs';
import { bossTip } from './campaign.mjs';
import { scenery } from './stadium.mjs';
import { createTeam, purchaseCaption } from './training-view.mjs';
import { ShotInput, aimAt } from './aim.mjs';
import { showReward } from './reward-fx.mjs';
import { Yard } from './yard.mjs';
import { SKILLS } from './league.mjs';
import { Match } from './match.mjs';
import { Motion } from './motion.mjs';
import { GameSound } from './audio.mjs';
import { drawIcon } from './icons.mjs';
import { opponentFor, paint } from './views.mjs';

const SLOT = 'monster-goal:match-v1';
const SOUND = 'monster-goal:sound';
const demoSilent = new URLSearchParams(location.search).get('mute') === '1';
const byId = id => document.getElementById(id);
const nodes = Object.fromEntries([
  'pitch', 'coins', 'manual-rate', 'auto-rate', 'match-index', 'progress', 'income', 'keeper-name',
  'round-label', 'health-fill', 'health-label', 'rematch', 'pitch-hint', 'announcement',
  'striker', 'keeper', 'arena', 'motion', 'sound', 'callout',
  'league', 'bench', 'team', 'expand', 'sizes', 'press', 'sheet', 'sheet-title', 'sheet-body', 'close-sheet',
].map(id => [id, byId(id)]));
createTeam(nodes.team);
function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key, value) {
  try { localStorage.setItem(key, value); } catch { /* In-memory play remains available. */ }
}
function load() {
  try { return JSON.parse(read(SLOT)); } catch { return null; }
}

let match = new Match(load());
const audio = new GameSound(demoSilent || read(SOUND) === 'off');
const keeperImage = nodes.keeper.querySelector('img');
function startMatch() {
  lastFrame = performance.now();
  requestAnimationFrame(frame);
  preloadKeepers(match);
  motion.rig.heads.src = './assets/art/striker/heads.webp';
}
const motion = new Motion({
  canvas: nodes.motion, striker: nodes.striker, keeper: nodes.keeper,
  onKick: (special,manual) => audio.play(special ? 'meteor' : 'kick', {
    volume: special || manual ? 1 : .74,
  }),
});
const yard = new Yard(nodes.arena, motion.reduced);
let time = 0;
let lastFrame = performance.now();
let quantity = 1;
const input = new ShotInput();
let autoClock = 0;
let autoPool = 0;
let saveAt = 0;
let displayedSecond = -1;
let calloutUntil = 0;
function save() {
  write(SLOT, JSON.stringify(match.state));
  saveAt = time + 1;
}
function draw() {
  paint(match, nodes, quantity);
  audio.setMode(match.state.mode);
}

function announce(title, detail, kind, duration) {
  nodes.callout.hidden = false;
  nodes.callout.dataset.kind = kind;
  nodes.callout.querySelector('strong').textContent = title;
  nodes.callout.querySelector('b').textContent = detail;
  nodes.announcement.textContent = `${title} ${detail}`;
  calloutUntil = time + duration;
  if (!motion.reduced) nodes.callout.animate([
    { opacity: 0, transform: 'translate(-50%,-20%)' },
    { opacity: 1, transform: 'translate(-50%,0)' },
  ], { duration: 155, easing: 'ease-out' });
}
function setSoundButton() {
  nodes.sound.setAttribute('aria-pressed', String(!audio.silent));
  nodes.sound.setAttribute('aria-label', audio.silent ? 'Включить звук' : 'Выключить звук');
  drawIcon(nodes.sound.querySelector('canvas'), audio.silent ? 'mute' : 'sound');
}
function enter(event) {
  motion.reset();
  showKeeper(match,keeperImage);
  autoClock = autoPool = 0;
  if (!['opponent','zone'].includes(event)) {
    input.settle();
    input.pending = input.previous = null;
  }
  if (match.state.mode === 'boss') {
    audio.play('boss');
    announce('БОСС', bossTip(match.state.zone), 'boss', 1.35);
  } else if (event === 'zone') {
    announce('УРОВЕНЬ ' + match.localZone, scenery(match.state.zone).venue, 'next', 1);
  } else if (event === 'timeout') {
    audio.play('timeout');
    announce('У босса ' + match.lastMiss + '% HP', 'Усиль команду ↓', 'timeout', 3);
  } else if (match.onMap) {
    audio.play('final');
    showLeague(match,nodes);
  }
  draw();
  save();
}
function predict(shot, flight) {
  const taps = input.settle(shot,time + flight);
  const automatic = Math.max(taps ? 0 : 1, Math.floor(autoPool + flight * match.stats.autoDps));
  return match.planStrike(taps,automatic,shot.aim,shot.kick,flight);
}
function impact(shot) {
  const event = match.land(shot.plan);
  if (!event) return null;
  autoClock = 0;
  autoPool = Math.max(0,autoPool - shot.plan.automaticDamage);
  yard.contact(time, event, shot);
  audio.hit(shot,event,match.corners.streak);
  if (event.goal || event.reward) {
    if (event.goal && !['training','learned'].includes(nodes.callout.dataset.kind)) nodes.callout.hidden = true;
    if (event.goal && match.state.totalGoals === 1 && !match.state.players.striker.level && !match.state.players.wing.level) {
      announce('Первый гол!', 'Выбери усиление внизу ↓', 'offer', 2.6);
    }
    nodes.announcement.textContent = 'Начислено монет: ' + event.reward;
    showReward(nodes, shot, event, motion.reduced);
  }
  if (event.goal || event.precision.kind !== 'none') save();
  if (event.ready && !['intermission','complete'].includes(match.state.transition?.mode)) audio.play('ready');
  draw();
  return event;
}
function manual(event, corner = null) {
  if (!match.canShoot) return;
  if (event.detail) {
    const rect = nodes.pitch.getBoundingClientRect();
    corner = aimAt((event.clientX-rect.x)*360/rect.width, (event.clientY-rect.y)*480/rect.height,match.corners.choice);
    motion.tap(time,event.clientX,event.clientY);
  }
  input.tap(corner,motion.shot,time);
}
function frame(now) {
  const elapsed = Math.max(0, Math.min(.08, (now - lastFrame) / 1000));
  lastFrame = now;
  if (!document.hidden && !nodes.sheet.open) {
    time += elapsed;
    const event = match.advance(elapsed);
    if (event) {
      enter(event);
      if (match.state.mode === 'boss') {
        if (nodes.bench.classList.contains('open')) nodes.expand.click();
        nodes.sheet.close();
      }
    }
    const second = Math.ceil(match.state.remaining || time);
    if (second !== displayedSecond) {
      displayedSecond = second;
      draw();
    }
    if (!nodes.callout.hidden && time >= calloutUntil) nodes.callout.hidden = true;
    if (match.canShoot) {
      if (!nodes.sheet.open && !nodes.bench.classList.contains('open')) {
        const target = match.corners.target;
        input.advance(match.corners,time,elapsed,match.state.zone,motion.shot);
        if (target !== match.corners.target) draw();
      }
      autoClock += elapsed;
      const { dps, autoDps } = match.stats;
      autoPool += elapsed * autoDps;
      const interval = Math.max(.31, .66 - Math.log2(1 + dps / 5) * .055);
      if (motion.width && !motion.shot && (autoClock >= interval || input.ready)) {
        if (nodes.callout.dataset.kind === 'training' && (input.ready || match.nextAssist)) nodes.callout.hidden = true;
        const manual = input.ready;
        motion.start(time, manual, match.prepareKick(), input.launch(match.corners), predict, impact);
      }
    }
    motion.draw(time, match, input.taps, opponentFor(match), input.pending);
    yard.draw(time, match);
    if (time >= saveAt) save();
  }
  requestAnimationFrame(frame);
}

const unlock = event => { if (!nodes.sound.contains(event.target)) audio.unlock(); };
for (const type of ['pointerdown','touchend']) byId('game').addEventListener(type,unlock,{capture:true,passive:true});
byId('game').addEventListener('click', event => {
  if (nodes.sound.contains(event.target)) return;
  audio.unlock();
  if (event.isTrusted && event.target.closest('#expand,#league,#sizes button,#close-sheet,[data-zone],[data-restart]')) {
    audio.play('ui');
  }
}, true);
nodes.pitch.addEventListener('pointerdown', event => {
  if (event.target.closest('button')) return;
  const r = nodes.pitch.getBoundingClientRect();
  if (aimAt((event.clientX-r.x)*360/r.width,(event.clientY-r.y)*480/r.height) !== null) input.press(time);
});
nodes.pitch.addEventListener('click', event => {
  if (event.target.closest('button')) return;
  manual(event);
});
nodes.arena.addEventListener('keydown', event => {
  if (/^[1-4]$/.test(event.key)) {
    if (!event.repeat) manual(event, Number(event.key)-1);
    return;
  }
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  if (!event.repeat) nodes.arena.click();
});
nodes.rematch.addEventListener('click', () => {
  if (match.travel(match.state.highest)) enter('zone');
});
nodes.sound.addEventListener('click', () => {
  audio.setSilent(!audio.silent);
  write(SOUND, audio.silent ? 'off' : 'on');
  setSoundButton();
});
nodes.league.addEventListener('click', () => showLeague(match,nodes));
nodes.expand.addEventListener('click', () => {
  const open = nodes.bench.classList.toggle('open');
  nodes.expand.setAttribute('aria-expanded', String(open));
  nodes.team.scrollTop = 0;
  draw();
});
nodes.bench.querySelector('.pack').addEventListener('click', () => {
  nodes.sizes.querySelector('[data-count="' + (quantity === 1 ? 10 : 1) + '"]').click();
});
nodes.sizes.addEventListener('click', event => {
  if (!event.target.dataset.count) return;
  quantity = Number(event.target.dataset.count);
  for (const button of nodes.sizes.children) button.setAttribute('aria-pressed', String(button === event.target));
  draw();
});
for (const skill of Object.keys(SKILLS)) {
  nodes[skill].addEventListener('click', () => {
    if (match.activate(skill)) {
      audio.play('buy');
      announce(SKILLS[skill], 'Команда бьёт вдвое сильнее 30 с', 'skill', 2);
      draw();
      save();
    }
  });
}
nodes.bench.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { buy, perk } = button.dataset;
  if (!buy && !perk) return;
  const previous = match.state.players[buy || perk].level;
  if (buy ? match.buy(buy, quantity) : match.improve(perk)) {
    audio.play('buy');
    nodes.income.hidden = true;
    const card = button.closest('.player,.train');
    if (!motion.reduced) card.animate([{ backgroundColor:'#ffd855' },{ backgroundColor:'#fff9dc' }], {duration:350});
    announce(...purchaseCaption(match,buy || perk,perk,previous));
    draw();
    save();
  }
});
nodes.sheet.addEventListener('cancel', event => {if(match.onMap)event.preventDefault();});
nodes['close-sheet'].addEventListener('click', () => nodes.sheet.close());
nodes.sheet.addEventListener('click', event => {
  if (event.target === nodes.sheet && !match.onMap) nodes.sheet.close();
  if ('continue' in event.target.dataset && match.continueWorld()) {
    nodes.sheet.close();
    enter('zone');
  }
  if (event.target.dataset.zone && match.travel(Number(event.target.dataset.zone))) {
    nodes.sheet.close();
    enter('travel');
  }
  if ('restart' in event.target.dataset && match.state.mode === 'complete') {
    match = new Match();
    nodes.income.hidden = true;
    nodes.sheet.close(); nodes.callout.hidden = true;
    nodes.sizes.firstElementChild.click();
    if (nodes.bench.classList.contains('open')) nodes.expand.click();
    enter('warmup');
  }
});
addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => {
  lastFrame = performance.now();
  if (document.hidden) save();
});

document.querySelectorAll('canvas[data-icon]').forEach(canvas => drawIcon(canvas));
setSoundButton();
showKeeper(match,keeperImage);
motion.reset();
draw();
if (match.onMap) showLeague(match,nodes);
if (document.readyState === "complete") startMatch();
else addEventListener("load",startMatch,{once:true});

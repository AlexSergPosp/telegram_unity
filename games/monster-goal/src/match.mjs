import { exploit, fixtureValue, fixtureHealth, FOCUS_SECONDS, FOCUS_BONUS, TRAINING_REWARD, keeperSlot } from './campaign.mjs';
import { strikerSkill, wingSkill, supportDamage, rebaseWait, restoreTechniques } from './training.mjs';
import { Corners } from './corners.mjs';
import { BOSS_TIME, GOALS, TEAM, ZONES, quote, teamStats, zoneStats } from './league.mjs';

const fresh = () => ({
  version: 5, balance: 2, focus: 0, charge: 0, assistWait: 0, zone: 1, highest: 1, savedGoals: 0, goals: 0, totalGoals: 0, mode: 'warmup',
  hp: zoneStats(1).hp, remaining: 0, coins: 0, transition: null, bonus: false,
  players: Object.fromEntries(TEAM.map(({ id }) => [id, { level: 0, perks: 0 }])),
  skills: { press: 0 },
});

function migrate(old) {
  const state = fresh();
  state.coins = old.coins;
  state.totalGoals = old.totalGoals;
  state.players.striker.level = old.upgrades?.power ?? 0;
  state.players.wing.level = old.upgrades?.tempo ?? 0;
  for (let n = 0; n < Math.min(5, old.upgrades?.curve ?? 0); n++) {
    state.coins += Math.floor(12 * 1.07 ** n);
  }
  const completed = old.mode === 'complete' || old.transition?.to === 'complete';
  const second = old.level === 1 || old.transition?.to === 'next';
  state.zone = completed ? 11 : second ? 6 : 1;
  state.highest = state.zone;
  state.goals = old.transition?.to === 'next' ? 0 : Math.min(old.rounds ?? 0, GOALS - 1);
  state.hp = zoneStats(state.zone).hp;
  delete state.assistWait;
  return restoreTechniques(state);
}

// Preserve the fraction left on a keeper from a 0.8.5 match, including a half-played boss.
function migrateHealth(state) {
  if (state.balance === 2 || state.transition || !state.hp) return;
  const n = state.zone - 1;
  const cups = [1,.90,.74,1.17,1.2,1.25,1.6,1.7,1.8,3.6,1.65,1.9,1.85,1.82,1.78,1.6,1.28,1.22,1.24,1.14];
  const hp = Math.ceil((10 * 1.06 ** n + 10 * n) * (1 + Math.min(n / 10, 2)));
  const boss = state.zone % 10 === 0;
  const scale = boss ? (14 - 4*n/199)*cups[Math.floor(n/10)] : 1 + .38*Math.max(0,1-Math.abs(n-104)/58);
  const rank = boss || !n ? 100 : [100,80,85,115,90,100,120,85,90,135][keeperSlot(state)];
  const oldMax = Math.round(Math.ceil(hp * scale) * rank / 100);
  state.hp = Math.ceil(state.hp * fixtureHealth(zoneStats(state.zone).hp,state) / oldMax);
}

function restore(data) {
  if (!data || !Number.isSafeInteger(data.coins) || data.coins < 0) return fresh();
  if (!data.version && [0, 1].includes(data.level)) return migrate(data);
  if (![2,3,4,5].includes(data.version) || !Number.isInteger(data.zone) || data.zone < 1 || data.zone > ZONES
    || !Number.isInteger(data.highest) || data.highest < data.zone || data.highest > ZONES
    || !['warmup', 'boss', 'practice', 'intermission', 'complete'].includes(data.mode)) return fresh();
  for (const player of TEAM) {
    const value = data.players?.[player.id];
    const removed = data.version < 5 && player.id === 'striker' ? 1 : 0;
    if (!Number.isInteger(value?.level) || value.level < 0 || value.level > 1000
      || !Number.isInteger(value.perks) || value.perks < 0 || value.perks > player.perks.length + removed) return fresh();
  }
  if (!data.skills || !Number.isFinite(data.hp) || data.hp < 0) return fresh();
  const copy = structuredClone(data);
  if (copy.version < 5 && copy.players.striker.perks >= 2) {
    copy.players.striker.perks--;
    copy.coins = Math.min(Number.MAX_SAFE_INTEGER, copy.coins + 100);
  }
  copy.skills = { press: copy.skills.press ?? 0 };
  if (copy.version === 2) {
    copy.version = 3;
    if (copy.mode === 'complete' || copy.transition?.mode === 'complete') {
      Object.assign(copy, {zone:11,highest:11,mode:'warmup',goals:0,savedGoals:0,transition:null,bonus:false,hp:zoneStats(11).hp});
    } else if (copy.zone===5 && copy.mode==='boss') {
      Object.assign(copy,{mode:'warmup',remaining:0,goals:0});
    }
    if (copy.hp > zoneStats(copy.zone).hp) copy.hp = zoneStats(copy.zone).hp;
  }
  if (data.version === 5) migrateHealth(copy);
  copy.balance = 2;
  if (!(copy.focus >= 0 && copy.focus <= FOCUS_SECONDS) || copy.mode !== 'boss') copy.focus = 0;
  return restoreTechniques(copy);
}

export class Match {
  constructor(saved, random = Math.random) {
    this.state = restore(saved);
    this.state.hp = Math.min(this.state.hp,this.maxHp);
    this.corners = new Corners(this.state.corners);
    this.state.corners = this.corners.state;
    this.random = random;
  }
  get level() { return Math.floor((this.state.zone - 1) / 100); }
  get stats() { return teamStats(this.state); }
  get onMap() { return ['intermission','complete'].includes(this.state.mode); }
  get localZone() { return (this.state.zone-1)%100 + 1; }
  get canShoot() { return !this.state.transition && !this.onMap; }
  continueWorld() {
    if (this.state.mode !== 'intermission' || this.state.zone !== 100) return false;
    this.enter(101);
    return true;
  }
  get maxHp() { return fixtureHealth(zoneStats(this.state.zone).hp,this.state); }
  get goalReward() { return fixtureValue(zoneStats(this.state.zone).reward,this.state) * (this.state.bonus ? 3 : 1) * (this.bossPractice ? TRAINING_REWARD(this.state.zone) : 1); }
  get bossPractice() { return this.state.mode === 'practice' && this.state.highest%10 === 0 && this.state.zone === this.state.highest-1; }
  get canReplayBoss() { return this.state.mode === 'practice' && this.canShoot; }

  enter(zone, mode) {
    const state = this.state;
    this.flying = null;
    const field = zoneStats(zone);
    if (state.zone !== zone) state.goals = 0;
    state.focus = 0;
    state.zone = zone;
    state.highest = Math.max(zone, state.highest);
    state.mode = mode ?? (field.boss ? 'boss' : 'warmup');
    state.hp = this.maxHp;
    state.remaining = field.boss ? BOSS_TIME : 0;
    state.bonus = !field.boss && this.random() < .01;
  }

  travel(zone) {
    if (!this.canShoot || !Number.isInteger(zone) || zone < 1 || zone > this.state.highest) return false;
    if (zone === this.state.zone || (zone % 10 === 0 && zone < this.state.highest)) return false;
    if (this.state.mode === 'warmup') this.state.savedGoals = this.state.goals;
    this.enter(zone, zone < this.state.highest ? 'practice' : undefined);
    if (this.state.mode === 'warmup') this.state.goals = this.state.savedGoals ?? 0;
    this.state.hp = this.maxHp;
    return true;
  }

  advance(seconds) {
    const state = this.state;
    for (const skill of Object.keys(state.skills)) state.skills[skill] = Math.max(0, state.skills[skill] - seconds);
    if (state.transition) {
      state.transition.delay -= seconds;
      if (state.transition.delay > 0) return null;
      const { zone, mode } = state.transition;
      state.transition = null;
      if (mode === 'complete' || mode === 'intermission') {
        state.mode = mode;
        return mode;
      }
      const changed = state.zone !== zone;
      this.enter(zone, mode);
      return changed ? 'zone' : 'opponent';
    }
    if (state.mode === 'boss') {
      state.focus = Math.max(0,(state.focus || 0) - seconds);
      // A ball already off the boot is the last play before the whistle.
      state.remaining = Math.max(this.flying ? .001 : 0, state.remaining - seconds);
      if (!state.remaining) {
        this.lastMiss = Math.ceil(100 * state.hp / this.maxHp);
        this.enter(state.zone - 1, 'practice');
        return 'timeout';
      }
    }
    return null;
  }

  get meteorHits() { return strikerSkill(this.state.players.striker.level).hits; }
  get meteorPower() { return strikerSkill(this.state.players.striker.level).power; }
  get assistInterval() { return wingSkill(this.state.players.wing.level).interval; }
  get nextAssist() {
    return this.assistInterval && this.state.assistWait === 0 ? supportDamage(this.stats.autoDps) : 0;
  }
  get charged() { return this.meteorHits > 0 && this.state.charge >= this.meteorHits; }
  isCritical(taps) { return taps >= 3; }

  // Bind earned techniques to the kick. A purchase during flight powers the next ball.
  prepareKick() {
    const {striker,wing} = this.state.players;
    return { striker: striker.level, wing: wing.level, power: this.meteorPower,
      charged: this.charged, assist:this.nextAssist, damage:this.stats.manualDamage };
  }

  strike(taps, automaticDamage, aim = null, kick = this.prepareKick()) {
    return this.land(this.planStrike(taps,automaticDamage,aim,kick));
  }

  // Lock the result on takeoff. Only the ball in flight can settle this transaction.
  planStrike(taps, automaticDamage, aim = null, kick = this.prepareKick(), flight = 0) {
    if (this.flying || !this.canShoot || (!taps && !automaticDamage)) return null;
    const state = this.state;
    const meteor = taps > 0 && kick.charged;
    const { assist } = kick;
    const trial = taps && aim != null ? new Corners(this.corners.state) : null;
    const precision = (trial ?? this.corners).resolve(trial ? aim : null, state.zone);
    const tapPower = taps + precision.extraTaps + (meteor ? kick.power - 1 : 0);
    const skill = strikerSkill(kick.striker);
    const gain = !skill.hits ? 0 : precision.kind === 'star' && skill.precision ? 2 : 1;
    const ready = gain > 0 && !this.charged && state.charge + gain >= this.meteorHits;
    const base = Math.max(1, Math.round(tapPower * kick.damage + automaticDamage)) + assist;
    const opening = state.mode==='boss' ? exploit(state.zone,{
      meteor, assist, taps, aim, precision:precision.kind, seconds:Math.max(0,state.remaining - flight),
    }) : 0;
    const focus = state.mode==='boss' && (precision.kind==='star' || state.focus > flight);
    const damage = base + Math.round(base * (opening + (focus ? FOCUS_BONUS : 0)) / 100);
    const goal = damage >= state.hp;
    const event = { damage, opening, assist, meteor, ready, precision, critical: this.isCritical(taps) || precision.kind==='power',
      goal, reward: precision.coins + (goal ? this.goalReward : 0), boss: state.mode === 'boss' };
    this.flying = { kick, event, gain, trial, automaticDamage };
    return this.flying;
  }

  land(plan) {
    if (!plan || plan !== this.flying || !this.canShoot) return null;
    this.flying = null;
    const { kick, gain, trial, event } = plan;
    const { meteor, assist, damage } = event;
    const state = this.state;
    if (event.boss && event.precision.kind==='star') state.focus = FOCUS_SECONDS;
    if (trial) Object.assign(this.corners.state,trial.state);
    const striker = strikerSkill(kick.striker);
    const wing = wingSkill(kick.wing);
    if (striker.hits) {
      const wasReady = this.charged;
      state.charge = meteor ? (event.goal ? striker.refund : 0) : Math.min(this.meteorHits, state.charge + gain);
      event.ready = !wasReady && this.charged;
    }
    if (wing.interval) {
      const step = wing.precision && event.precision.kind === 'star' ? 2 : 1;
      state.assistWait = assist ? this.assistInterval - 1 : Math.max(0, state.assistWait - step);
    }
    state.hp = Math.max(0, state.hp - damage);
    state.coins += event.reward;
    if (!event.goal) return event;
    state.totalGoals++;
    state.goals++;
    const finish = state.zone === ZONES ? 'complete' : state.zone === 100 ? 'intermission' : null;
    const promote = event.boss || state.mode === 'warmup' && state.goals >= GOALS;
    if (promote) state.savedGoals = 0;
    state.transition = {
      zone: promote && !finish ? state.zone + 1 : state.zone,
      mode: finish ?? (promote ? undefined : state.mode),
      delay: event.boss ? 1.4 : .59,
    };
    return event;
  }

  buy(id, quantity = 1) {
    const player = TEAM.find(item => item.id === id);
    if (!player || ![1, 10, 25, 100, Infinity].includes(quantity) || this.onMap) return false;
    const member = this.state.players[id];
    const { cost, count } = quote(player, member.level, quantity, this.state.coins);
    if (count < 1 || this.state.coins < cost) return false;
    this.state.coins -= cost;
    const previous = member.level;
    member.level += count;
    if (id === 'striker') this.state.charge = Math.min(this.state.charge,this.meteorHits);
    if (id === 'wing') {
      this.state.assistWait = rebaseWait(this.state.assistWait,wingSkill(previous).interval,this.assistInterval);
    }
    return true;
  }

  improve(id) {
    const player = TEAM.find(item => item.id === id);
    if (!player || this.onMap) return false;
    const member = this.state.players[id];
    const perk = player.perks[member.perks];
    if (!perk || member.level < perk.level || this.state.coins < perk.cost) return false;
    this.state.coins -= perk.cost;
    member.perks++;
    return true;
  }

  learned(skill) {
    return TEAM.some(player => player.perks.slice(0, this.state.players[player.id].perks)
      .some(perk => perk.skill === skill));
  }
  activate(skill) {
    if (!this.learned(skill) || this.state.skills[skill] > 0 || !this.canShoot) return false;
    this.state.skills[skill] = 600;
    return true;
  }
}

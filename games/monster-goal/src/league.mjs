export const MATCHES = [
  { name: 'Чемпионат двора', keeper: 1, keeperName: 'Ржавая Варежка' },
  { name: 'Чемпионат страны', keeper: 2, keeperName: 'Трёхглазый' },
];

export const ZONES = MATCHES.length * 100;
export const GOALS = 10;
export const BOSS_TIME = 30;

// Compensate for team power jumps as the first perks and new recruits come online.
const cupRounds = [1,.90,.74,1.17,1.2,1.25,1.6,1.7,1.8,3.6,1.65,1.9,1.85,1.82,1.78,1.6,1.28,1.22,1.24,1.14];
export function zoneStats(zone) {
  const boss = zone % 10 === 0;
  const n = Math.max(0, Math.min(ZONES - 1, zone - 1));
  // Gradual global curve. A new championship continues the same economy.
  const hp = Math.ceil((10 * 1.06 ** n + 10 * n) * (1 + Math.min(n / 10, 2)));
  const reward = Math.ceil(2 * 1.047 ** n);
  const stage = Math.floor(n/10);
  const field = 1 + .38 * Math.max(0,1-Math.abs(n-104)/58);
  const factor = boss ? (14 - 4 * n / (ZONES - 1))*cupRounds[stage] : field;
  return { boss, hp: Math.ceil(hp * factor), reward: reward * (boss ? 15 : 1) };
}

const doubles = [10, 25, 50].map((level, index) => ({
  level, factor: 2, costFactor: [10, 25, 100][index],
}));
const finisher = { level: 75, factor: 2.5, costFactor: 800 };
const link = { level: 100, share: .05, costFactor: 500 };

function autoPlayer(id, name, price, dps, perks) {
  return {
    id, name, price, dps,
    perks: perks.map(perk => ({ ...perk, cost: perk.costFactor * price })),
  };
}

export const TEAM = [
  {
    id: 'striker', name: 'Лёха', price: 2, dps: 0,
    perks: [
      { level: 10, factor: 2, cost: 30 },
      { level: 50, factor: 2, cost: 1000 },
      { level: 75, factor: 2, cost: 8000 },
      { level: 100, factor: 2.5, cost: 80000 },
      { level: 125, factor: 3, cost: 120000 },
      { level: 150, factor: 3.5, cost: 250000 },
    ],
  },
  autoPlayer('wing', 'Рыжий', 2, 5, [...doubles, finisher, link]),
  autoPlayer('back', 'Дядя Валера', 35, 22, [
    ...doubles, { level: 75, skill: 'press', costFactor: 200 }, link,
    { level: 125, factor: 2.5, costFactor: 40000 },
  ]),
  autoPlayer('captain', 'Капитан Ника', 140, 74, [...doubles, finisher]),
  autoPlayer('coach', 'Семёныч', 500, 245, [
    ...doubles, { level: 75, team: 1.25, costFactor: 200 }, link,
  ]),
];

export const SKILLS = { press: 'Прессинг' };

function levelPrice(player, level) {
  const early = player.id === 'striker' || player.id === 'wing' ? 1.25 : 1.12;
  return player.price * early ** Math.min(level, 15) * 1.015 ** Math.max(0, level - 15);
}

export function quote(player, level, quantity, coins) {
  let cost = 0;
  let count = 0;
  while (count < quantity && level + count < 1000) {
    const next = levelPrice(player, level + count);
    if (quantity === Infinity && Math.floor(cost + next) > coins) break;
    cost += next;
    count++;
  }
  return { cost: Math.floor(cost), count };
}

export function playerPower(player, level, perks) {
  let power = (player.dps || 1) * level;
  for (const perk of player.perks.slice(0, perks)) power *= perk.factor ?? 1;
  return power;
}

export function teamStats(state) {
  let tap = 1;
  let dps = 0;
  let share = 0;
  let multiplier = state.skills.press > 570 ? 2 : 1;
  for (const player of TEAM) {
    const { level, perks } = state.players[player.id];
    const damage = playerPower(player, level, perks);
    if (player.dps) dps += damage;
    else tap += damage;
    for (const perk of player.perks.slice(0, perks)) {
      share += perk.share ?? 0;
      multiplier *= perk.team ?? 1;
    }
  }
  dps *= multiplier;
  const manualDamage = tap + dps * share;
  // The forward takes one free shot per second even before the first hire.
  const autoDps = 1 + dps;
  return { manualDamage, autoDps, dps };
}

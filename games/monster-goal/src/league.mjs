export const MATCHES = [
  { name: 'Чемпионат двора', keeper: 1, keeperName: 'Ржавая Варежка' },
  { name: 'Чемпионат страны', keeper: 2, keeperName: 'Трёхглазый' },
];

export const ZONES = MATCHES.length * 100;
export const GOALS = 10;
export const BOSS_TIME = 30;

// Fixed checkpoints. A recruit or a lucky payout never increases a rival's HP.
const bossHp = [
  7600, 13400, 19300, 41000, 53000, 83600, 180000, 251000, 366000, 1100000,
  1500000, 2470000, 3180000, 5150000, 8950000, 15400000, 20500000, 40800000, 61500000, 116000000,
];
// The nine fixtures before each boss interpolate between these two anchors.
const grounds = [
  [10,470], [520,1100], [1170,1740], [1850,3440], [3550,4460], [4700,6700],
  [7300,11500], [12500,17100], [18100,27500], [29600,55000],
  [61000,95000], [103000,148000], [155000,232000], [242000,320000], [350000,570000],
  [620000,995000], [1050000,1670000], [1830000,3100000], [3330000,5750000], [6120000,9100000],
];
const intro = [10,55,94,138,192,248,320,390,470];
export function zoneStats(zone) {
  const n = Math.max(0, Math.min(ZONES-1, zone-1));
  const boss = n%10 === 9;
  const stage = Math.floor(n/10);
  const [start,end] = grounds[stage];
  const hp = boss ? bossHp[stage] : intro[n] ?? Math.round(start*(end/start)**((n%10)/8));
  const reward = Math.ceil(2 * 1.047 ** n);
  return {boss,hp,reward:reward*(boss ? 15 : 1)};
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

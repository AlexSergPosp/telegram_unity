
export const chapter = zone => Math.floor((zone-1)/10);
export const local = zone => (zone-1)%100+1;
export const worldName = zone => zone<=100 ? 'Двор' : 'Страна';

// A boss is vulnerable to a particular play. Unassisted shots always keep their full damage.
const rules = [
  ['Точно по звезде', s=>s.precision==='star', 40],
  ['Нижние углы', s=>s.aim>=2, 35],
  ['Метеор', s=>s.meteor, 45],
  ['Залп Рыжего', s=>s.assist>0, 25],
  ['Левые углы', s=>s.aim===0 || s.aim===2, 40],
  ['Два тапа за удар', s=>s.taps>=2, 35],
  ['Верхние углы', s=>s.aim===0 || s.aim===1, 40],
  ['Автоудар без тапа', s=>s.taps===0, 30],
  ['Удар за три звезды', s=>s.precision==='power', 65],
  ['Метеор во второй половине', s=>s.meteor && s.seconds<=15, 80],
  ['Правые углы', s=>s.aim===1 || s.aim===3, 45],
  ['Три тапа за удар', s=>s.taps>=3, 55],
  ['Звезда внизу', s=>s.precision==='star' && s.aim>=2, 75],
  ['Метеор с Рыжим', s=>s.meteor && s.assist>0, 90],
  ['Левый верхний угол', s=>s.aim===0, 70],
  ['Залп без тапа', s=>s.assist>0 && !s.taps, 55],
  ['Правый нижний угол', s=>s.aim===3, 70],
  ['Метеор по звезде', s=>s.meteor && s.precision==='star', 95],
  ['Первые 5 секунд', s=>s.seconds>25, 65],
  ['Звезда или Метеор', s=>s.precision==='star' || s.meteor, 35],
];
export function bossTip(zone) {
  const [name,,percent] = rules[chapter(zone)];
  if (zone===10) return 'Звезда +' + (percent+FOCUS_BONUS) + '% · затем +' + FOCUS_BONUS + '% на ' + FOCUS_SECONDS + ' с';
  return name + '  +' + percent + '%';
}
export function exploit(zone,play) {
  const [,works,percent] = rules[chapter(zone)];
  return works(play) ? percent : 0;
}

// A ten-goal fixture ramps towards a captain. Keep the defeated keeper until the net settles.
const cuts = [100,85,96,115,94,108,120,100,112,160];
const debut = [10,14,18,22,28,34,40,45,52,70];
export function fixtureHealth(value,state) {
  if (state.zone === 1) return debut[keeperSlot(state)];
  return fixtureValue(value,state);
}
export const TRAINING_REWARD = zone => zone <= 100 ? 5 : 8;
export const FOCUS_SECONDS = 2;
export const FOCUS_BONUS = 30;
export function keeperSlot(state) {
  return Math.max(0,state.goals-Number(Boolean(state.transition))) % 10;
}
export function keeperRank(state) {
  if (state.zone%10===0 || state.zone===1) return 100;
  return cuts[keeperSlot(state)];
}
export function fixtureValue(value, state) {
  return Math.max(1,Math.round(value*keeperRank(state)/100));
}

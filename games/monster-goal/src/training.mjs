// Each step changes a single property. A bulk purchase learns every crossed step.
function steps(changes) {
  let learned = {};
  return changes.map(change => {
    learned = {...learned,...change};
    return learned;
  });
}
export const STRIKER_STEPS = steps([
  {level:0, hits:0, power:1, precision:false, refund:0},
  {level:5, hits:20, power:2},
  {level:15, precision:true},
  {level:25, hits:16},
  {level:45, power:3},
  {level:75, hits:14},
  {level:110, refund:2},
  {level:150, hits:12},
  {level:200, power:4},
]);
export const WING_STEPS = steps([
  {level:0, interval:0, precision:false},
  {level:8, interval:12},
  {level:15, interval:9},
  {level:25, interval:7},
  {level:40, precision:true},
  {level:60, interval:5},
  {level:95, interval:4},
  {level:150, interval:3},
  {level:240, interval:2},
]);
export const strikerSkill = level => STRIKER_STEPS.findLast(step => level >= step.level);
export const wingSkill = level => WING_STEPS.findLast(step => level >= step.level);
export const supportDamage = autoDps => Math.ceil(autoDps * .8);

// Preserve the fraction of the wait that is left, rounding up to a whole shot.
export function rebaseWait(wait, oldInterval, interval) {
  if (!interval) return 0;
  if (!oldInterval || !Number.isInteger(wait) || wait < 0 || wait >= oldInterval) return interval-1;
  return Math.ceil(wait * (interval-1) / (oldInterval-1));
}

export function restoreTechniques(state) {
  const old = state.version < 4;
  const hits = strikerSkill(state.players.striker.level).hits;
  const wing = state.players.wing.level;
  const interval = wingSkill(wing).interval;
  const previous = old ? (wing >= 10 ? 2 : 3) : interval;
  const limit = old ? 12 : hits;
  if (!Number.isInteger(state.charge) || state.charge < 0 || state.charge > limit) state.charge = 0;
  if (old) state.charge = Math.floor(state.charge * hits / limit);
  state.assistWait = rebaseWait(state.assistWait,previous,interval);
  state.version = 5;
  return state;
}

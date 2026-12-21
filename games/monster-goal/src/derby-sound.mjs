// Mix levels are linear, relative to the mastered files. Variation never changes game state.
export const bank = {
  kick:    { gains: [.44,.51,.45,.39], spread: .042, pan: -.13 },
  save:    { gains: [.33,.28,.25], spread: .044 },
  hard:    { gain: .36, spread: .04 },
  goal:    { gains: [.43,.46], spread: .036 },
  meteor:  { gain: .56, pan: -.08 },
  boom:    { gain: .29 },
  ready:   { gain: .20 },
  payout:  { gains: [.19,.205], spread: .024 },
  buy:     { gain: .31, spread: .023 },
  ui:      { gain: .13, spread: .03 },
  roar:    { gains: [.20,.17,.21], spread: .035, stands: true },
  derby:   { gain: .23, stands: true },
  whistle: { gain: .077, stands: true },
  champions: { gain: .34, stands: true },
};

export function paths(id) {
  const item = bank[id];
  const prefix = (item.stands ? 'stands/' : 'foley/') + id;
  return item.gains ? item.gains.map((_,i) => prefix+(i+1)+'.wav') : [prefix+'.wav'];
}

export class Effects {
  constructor(context, destination, load) {
    this.context = context;
    this.destination = destination;
    this.load = load;
    this.last = new Map();
    this.voices = new Set();
    this.generation = 0;
    for (const id of Object.keys(bank)) {
      for (const path of paths(id)) load(path);
    }
  }

  stop() {
    this.generation++;
    for (const source of this.voices) source.stop();
    this.voices.clear();
    this.last.clear();
  }

  async play(id, { delay = 0, volume = 1, pan = 0, offset = 0, rate = 1 } = {}) {
    const item = bank[id];
    if (!item) return;
    const epoch = this.generation;
    const ctx = this.context;
    const now = ctx.currentTime;
    const last = this.last.get(id);
    if (last && now-last.time < (id === 'ui' ? .065 : .047)) return;
    const list = paths(id);
    const count = list.length;
    // A two-variant cue can alternate. Larger sets draw without immediate repeats.
    const index = last && count>1 ? (last.index+1+Math.floor(Math.random()*(count-1)))%count
      : Math.floor(Math.random()*count);
    this.last.set(id, {time:now,index});
    const buffer = await this.load(list[index]);
    if (!buffer || epoch !== this.generation || ctx.currentTime > now+delay+.115) return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate + (Math.random()*2-1)*(item.spread || 0);
    const gain = ctx.createGain();
    gain.gain.value = volume*(item.gains?.[index] ?? item.gain);
    const position = pan || item.pan;
    source.connect(gain);
    if (position && ctx.createStereoPanner) {
      const output = ctx.createStereoPanner();
      output.pan.value = position;
      gain.connect(output).connect(this.destination);
    } else gain.connect(this.destination);
    this.voices.add(source);
    source.onended = () => this.voices.delete(source);
    source.start(Math.max(now+delay,ctx.currentTime),offset);
  }
}

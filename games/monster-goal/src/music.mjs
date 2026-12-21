// Both arrangements share a pulse. Switch on a beat, then let the new band own the tempo.
const beat = 60 / 112;
const cueFor = mode => ['intermission','complete'].includes(mode) ? 'victory' : mode === 'boss' ? 'boss' : 'yard';
const level = {yard:.66, boss:.68, victory:.82};

export class MatchMusic {
  constructor(context, destination, load) {
    this.context = context;
    this.load = load;
    this.bus = context.createGain();
    this.bus.connect(destination);
    this.current = null;
    this.serial = 0;
  }

  async switchTo(mode) {
    const key = cueFor(mode);
    if (key === this.requested) return;
    this.requested = key;
    const serial = ++this.serial;
    const buffer = await this.load('music/'+key+'.mp3');
    if (serial !== this.serial) return;
    if (!buffer) {
      this.requested = null;
      if (mode === 'complete') this.stop();
      return;
    }
    const ctx = this.context;
    const old = this.current;
    const now = ctx.currentTime + .009;
    let at = now;
    if (old && key !== 'victory' && old.key !== 'victory') {
      at = old.at + Math.ceil((now-old.at)/beat)*beat;
    }
    if (old) {
      const fade = old.gain.gain;
      fade.cancelScheduledValues(now);
      fade.setValueAtTime(fade.value, now);
      fade.linearRampToValueAtTime(0,at+.120);
      old.source.stop(at+.135);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = key !== 'victory';
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0,at);
    gain.gain.linearRampToValueAtTime(level[key],at+(old ? .045 : .012));
    source.connect(gain).connect(this.bus);
    source.start(at);
    this.current = {key,source,gain,at};
    if (key === 'boss') this.load('music/victory.mp3');
  }

  duck(scale,hold) {
    const gain = this.bus.gain;
    const t = this.context.currentTime;
    gain.cancelScheduledValues(t);
    gain.setTargetAtTime(scale,t,.022);
    gain.setTargetAtTime(1,t+hold,.116);
  }

  stop() {
    this.serial++;
    this.current?.source.stop();
    this.current = null;
    this.requested = null;
  }
}

import { Effects } from './derby-sound.mjs';
import { MatchMusic } from './music.mjs';

function makeLoader(context) {
  const buffers = new Map();
  return path => {
    if (!buffers.has(path)) {
      const pending = fetch('./assets/audio/'+path).then(response => {
        if (!response.ok) throw Error(response.statusText);
        return response.arrayBuffer();
      }).then(bytes => context.decodeAudioData(bytes)).catch(error => {
        buffers.delete(path);
        console.warn('Sound unavailable',path,error);
        return null;
      });
      buffers.set(path,pending);
    }
    return buffers.get(path);
  };
}

export class GameSound {
  constructor(silent) {
    this.silent = silent;
    this.mode = 'warmup';
    this.paused = true;
    const sync = () => {
      if (document.hidden) this.pause();
      else if (this.context && !this.silent) this.unlock();
    };
    document.addEventListener('visibilitychange',sync);
    addEventListener('pagehide',() => this.pause());
    addEventListener('pageshow',sync);
  }

  setup() {
    const ctx = this.context = new AudioContext({latencyHint:'interactive'});
    const load = makeLoader(ctx);
    const master = this.master = ctx.createGain();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -5;
    limiter.knee.value = 5;
    limiter.ratio.value = 15;
    limiter.attack.value = .002;
    limiter.release.value = .12;
    master.connect(limiter).connect(ctx.destination);
    const foley = ctx.createGain();
    foley.gain.value = .81;
    foley.connect(master);
    this.effects = new Effects(ctx,foley,load);
    this.music = new MatchMusic(ctx,master,load);
  }

  unlock() {
    if (this.silent || document.hidden || !window.AudioContext) return;
    if (!this.context) this.setup();
    const ctx = this.context;
    if (!this.paused && ctx.state === 'running') return;
    this.paused = false;
    this.master.gain.value = 1;
    if (ctx.state !== 'running' || this.suspending) {
      ctx.resume().catch(() => {});
    }
    if (this.mode !== 'complete') this.music.switchTo(this.mode);
  }

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    if (!this.paused) this.music.switchTo(mode);
    else if (mode === 'complete') this.music?.stop();
  }

  pause() {
    this.paused = true;
    if (!this.context) return;
    this.master.gain.value = 0;
    this.effects.stop();
    if (this.mode === 'complete') this.music.stop();
    this.suspending = this.context.suspend().catch(() => {}).finally(() => {
      this.suspending = null;
      if (!this.paused) this.context.resume().catch(() => {});
    });
  }

  setSilent(silent) {
    this.silent = silent;
    if (silent) this.pause();
    else this.unlock();
  }

  play(cue,options) {
    if (this.paused) return;
    if (cue === 'boss') {
      this.effects.play('derby');
      this.music.duck(.73,.31);
    } else if (cue === 'timeout') {
      this.effects.play('whistle');
      this.music.duck(.58,.63);
    } else if (cue === 'final') {
      this.effects.play('champions');
    } else {
      if (cue === 'meteor') this.music.duck(.66,.25);
      if (cue === 'buy') this.music.duck(.8,.105);
      this.effects.play(cue,options);
    }
  }

  hit(shot,event,streak) {
    if (this.paused) return;
    const pan = shot.x > .61 ? .20 : -.075;
    if (event.precision.kind === 'star' && !event.ready) {
      this.effects.play('ready',{offset:.11,rate:[1,1,1.26,1.5][streak],delay:.058,volume:.69});
    }
    if (event.precision.kind === 'coins' && !event.goal) this.effects.play('payout',{delay:.35});
    if (event.precision.kind === 'power') this.music.duck(.68,.17);
    if (event.assist && !event.goal) this.effects.play('hard',{delay:.064,pan:.67,rate:1.15,volume:.64});
    if (event.meteor) this.effects.play('boom',{pan,volume:event.goal ? .78:1});
    if (!event.goal) {
      if (!event.meteor) this.effects.play(event.critical?'hard':'save',{pan,volume:shot.manual?1:.72});
      return;
    }
    this.music.duck(event.boss ? .43 : .72, event.boss ? 1.3 : .27);
    this.effects.play('goal',{pan});
    this.effects.play('roar',{delay:.045,volume:event.boss?1.48:event.meteor?1.24:1});
    this.effects.play('payout',{delay:.37,volume:event.boss?1.35:1});
  }
}

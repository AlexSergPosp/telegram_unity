const clamp = t => Math.min(1, Math.max(0,t));
const smooth = t => clamp(t)**2 * (3-2*clamp(t));
const mix = (a,b,t) => a+(b-a)*t;
const thigh=211, shin=215;

export function pose(time, age, rig) {
  // Original drawing coordinates. The planted sole is at y=1241 throughout the kick.
  const beat=rig.reduced ? .5 : time/.72 % 1;
  const juggle=Math.sin(beat*Math.PI)**2;
  const idle = rig.reduced ? 0 : Math.sin(time*3.6);
  const active = age !== null;
  const special = active && rig.special;
  const wind = active ? smooth(age/.035) : 0;
  const release = active ? smooth((age-.029)/.083) : 0;
  const returnLeg = active ? smooth((age-.164)/.256) : 1;
  const windup = wind*(1-release);
  const reach = release*(1-returnLeg);
  const effort = active ? smooth(age/.118)*(1-smooth((age-.165)/.255)) : 0;
  const from = rig.entry;
  // In a volley the balancing arm stays up until the last kick has settled.
  const since = active ? age : time - (rig.startedAt ?? -Infinity);
  const drive = mix(from?.drive ?? 0, rig.power ?? 0, smooth(since/.174))
    * (1-smooth((since-.28)/.39)) * (1-smooth((time-rig.goalAt)/.26) * (rig.goalAt > (rig.startedAt ?? 0) ? 1 : 0));
  const after = time-rig.goalAt;
  const cheer = !active && !rig.reduced && after < .58 ? Math.sin(Math.PI*clamp((after-.065)/.5))**2 : 0;
  const lift = 47*cheer;
  const crouch = 13*windup + 5*effort + 2*juggle;
  const shift = -18*effort+2*idle;
  const hipY = 746+crouch-lift;
  const lean = idle*.009 - effort*(special?.28:.16) + windup*.036 - cheer*.086;
  const turn = (special ? 1.51 : [1.22,1.36,1.14][rig.variant]);
  const spin = active ? smooth((age-.123)/.061)*(1-smooth((age-.184)/.202)) : 0;
  // Both leg links rotate about real pivots. The instep flick starts at the knee.
  const restingThigh=.12+.32*juggle;
  const restingShin=-.025-.08*juggle;
  function swing(initial,back,contact,rest) {
    if (!active) return rest;
    return mix(mix(mix(initial??rest,back,wind),contact,release),rest,returnLeg);
  }
  const upper=swing(from?.upper,.27,turn,restingThigh)+spin*.055;
  const lower=swing(from?.lower,-.72,turn-.30,restingShin)+spin*.16;
  const angle=swing(from?.angle,.31,special ? -.5 : -.34,-.045-.095*juggle);
  const kickHip={x:398+shift,y:hipY};
  const knee={x:kickHip.x+thigh*Math.sin(upper),y:hipY+thigh*Math.cos(upper)};
  const ankle={x:knee.x+shin*Math.sin(lower),y:knee.y+shin*Math.cos(lower)};
  const supportHip={x:299+shift,y:hipY};
  const support={x:295,y:1171-lift};
  const dx=support.x-supportHip.x,dy=support.y-supportHip.y;
  const d=Math.hypot(dx,dy);
  const a=Math.acos(clamp((thigh**2 + d*d - shin**2)/(2*thigh*d)))+Math.atan2(dx,dy);
  const supportKnee={x:supportHip.x+thigh*Math.sin(a),y:hipY+thigh*Math.cos(a)};
  const blink = !rig.reduced && time%4.76>4.65;
  const face = cheer>.03 ? 'grin' : effort>.28 || drive>.61 ? 'focus' : blink ? 'blink' : 'idle';
  return {hipY, shift, drive, effort, special, cheer, face, idle, lean, beat, upper, lower, angle,
    supportHip,supportKnee,support,kickHip,knee,ankle};
}

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Match} from '../games/monster-goal/src/match.mjs';
import {zoneStats} from '../games/monster-goal/src/league.mjs';

function boss(zone=10) {
  const m=new Match(null,()=>.5);
  for (const id of ['striker','wing']) Object.assign(m.state.players[id],{level:12,perks:1});
  m.enter(zone);
  return m;
}

test('same team, same 30 seconds, aiming can change the outcome',()=>{
  const plain=boss(), precise=boss();
  for(const m of [plain,precise]){
    for(let i=0;i<90;i++){
      const corner=m===plain?null:m.corners.choice?1:m.corners.target;
      if(m.strike(1,40,corner).goal)break;
      m.advance(1/3);
    }
  }
  assert.equal(precise.state.transition.zone,11);
  assert.equal(plain.state.transition,null);
  plain.advance(.01);
  assert.ok(plain.bossPractice && plain.lastMiss>0);
});

test('bonus applies on contact, renews but never stacks and expires in flight',()=>{
  const m=new Match();
  m.enter(10);
  const plan=m.planStrike(1,0,m.corners.target);
  assert.equal(m.state.focus,0);
  m.land(plan);
  assert.equal(m.strike(0,100).damage,130);
  m.advance(1);
  m.strike(1,0,m.corners.target);
  m.advance(1.9);
  const restored=new Match(m.state);
  assert.equal(restored.strike(0,100).damage,130);
  const flight=restored.planStrike(0,100,null,undefined,.2);
  restored.advance(.2);
  assert.equal(restored.land(flight).damage,100);
});

test('practice pays only on the last ground, replay respects the original HP and clock',()=>{
  for (const zone of [10,100,110,200]){
    const m=boss(zone), hp=m.maxHp;
    m.strike(0,Math.floor(hp/2));
    m.advance(30);
    const reward=zoneStats(zone-1).reward*(zone<=100?5:8);
    assert.equal(m.strike(0,m.maxHp).reward,reward);
    m.advance(1);
    assert.equal(m.state.coins,reward);
    assert.ok(m.travel(zone-2));
    assert.equal(m.goalReward,zoneStats(zone-2).reward);
    assert.ok(m.travel(zone));
    assert.equal(m.state.remaining,30);
    assert.equal(m.state.focus,0);
    assert.equal(m.state.hp,hp);
  }
});

test('0.8.5 save carries progress across new HP curve exactly once',()=>{
  const data=boss().state;
  delete data.balance;
  delete data.focus;
  Object.assign(data,{hp:1410,remaining:16,coins:143});
  const m=new Match(data);
  assert.equal(m.state.hp,3800);
  assert.deepEqual(m.state.players,data.players);
  assert.equal(m.state.coins,143);
  assert.equal(m.state.remaining,16);
  assert.deepEqual(new Match(m.state).state,m.state);
});

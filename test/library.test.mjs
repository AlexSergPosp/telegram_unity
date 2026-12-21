import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {discover} from '../tools/catalog.mjs';
import {card, sortCards} from '../launcher/catalog.mjs';

test('Игры обнаруживаются по папке, без регистрации', t=>{
  const path = mkdtempSync(join(tmpdir(),'tg-library-'));
  t.after(()=>rmSync(path,{recursive:true,force:true}));
  for (const id of ['sample-one','sample-two']) {
    mkdirSync(join(path,id));
    writeFileSync(join(path,id,'index.html'),'OK');
  }
  writeFileSync(join(path,'sample-two','card.json'),'{"title":"Вторая"}');
  assert.deepEqual(discover(path,true),[{id:'sample-one',meta:false},{id:'sample-two',meta:true}]);
  assert.equal(card('sample-one').title,'Sample one');
  assert.equal(card('sample-two',null).url,'./games/sample-two/index.html');
  assert.deepEqual(sortCards([card('a'),card('b',{order:1})]).map(g=>g.id),['b','a']);
});
test('Проверка доступных игр и защита пути', ()=>{
  assert.ok(discover(undefined,true).some(game=>game.id==='monster-goal'));
  for (const id of ['../app','https://x','a/b','..','']) assert.throws(()=>card(id));
  assert.equal(card('test',{cover:'../file.png'}).cover,'');
});

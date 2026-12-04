import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detectGesture,judge,targetForBeat} from './engine.js';
test('gestos respeitam os lados anatômicos',()=>{const pose=Array.from({length:33},()=>({x:0,y:0,visibility:1}));pose[11]={x:.3,y:.5};pose[12]={x:.7,y:.5};pose[0]={x:.5,y:.1};assert.equal(detectGesture(pose,pose[11],null),0);assert.equal(detectGesture(pose,pose[0],null),1);assert.equal(detectGesture(pose,null,pose[12]),2);assert.equal(detectGesture(pose,null,pose[0]),3);assert.equal(detectGesture(null,null,null),null);});
test('cada instrumento fica em destaque por quatro batidas e o ciclo se repete', () => {
  const targets = Array.from({ length: 19 }, (_, i) => targetForBeat(i - 1, 17));
  assert.deepEqual(targets, [null, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 0, null]);
});

test('pontuação aceita acertos em todo o bloco e respeita o próximo alvo', () => {
  const beatMs = 625;
  for (let beat = 0; beat < 4; beat++) {
    assert.equal(judge(beat * beatMs, beatMs, 0, 32).hit, true);
    assert.equal(judge(beat * beatMs, beatMs, 1, 32).hit, false);
  }
  assert.equal(judge(2500, beatMs, 0, 32).hit, false);
  assert.equal(judge(2500, beatMs, 1, 32).hit, true);
  assert.equal(judge(2200, beatMs, 1, 32).hit, false);
  assert.equal(judge(20000, beatMs, 0, 32).hit, false);
});

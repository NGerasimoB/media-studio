const test = require('node:test');
const assert = require('node:assert/strict');
const {clock} = require('../assets/visual-kit/beat.js');
const {simulateSlab, contactTime} = require('../assets/remotion/physics.cjs');
test('overlapping backgrounds never imply overlapping price labels', () => {
  const a = clock(30, 180).between(3.6, 3.8);
  assert.deepEqual(a.titles(108), [1,0]);
  assert.deepEqual(a.titles(114), [0,1]);
  for (let f=107; f<=115; f++) assert.equal(a.titles(f).filter(v=>v>0).length <= 1, true);
});
test('changing duration changes result and SFX, not the click', () => {
  const c = clock(30, 420);
  for (const end of [6.24, 6.6, 7]) {
    const action = c.between(5.25, end);
    assert.equal(action.cue('start',{id:'click',sound:'tap'}).frame, 158);
    const f = action.cue('settle',{id:'ready',sound:'bell'}).frame;
    assert.equal(action.done(f-1), false);
    assert.equal(action.progress(f), 1);
    assert.equal(action.done(f), true);
    assert.equal(f, Math.ceil(end*30));
  }
});
test('impact follows physical contact across frame rates', () => {
  for (const fps of [25,30,30000/1001,60]) for (const releaseAt of [0, 0.5, 1.22]) {
    const end = contactTime(simulateSlab({duration:4,releaseAt}));
    const step = clock(fps,Math.ceil(fps*4)).between(releaseAt,end);
    assert.ok(step.settle/fps + 1e-9 >= end && (step.settle-1)/fps < end);
    assert.ok(step.start < step.settle);
  }
});
test('reject missing, out of range and duplicate timing; instant moves are legal', () => {
  const c=clock(30,120);
  assert.throws(()=>c.between(1,0));
  for (const v of [Infinity,NaN,-1,4]) assert.throws(()=>c.at(v));
  assert.equal(c.between(1).progress(30),1);
  assert.throws(()=>c.between(1).cue('start',{id:'click',sound:'tick',t:1}));
});

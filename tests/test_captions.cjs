const {test} = require('node:test');
const assert = require('node:assert/strict');
const {captionPages, captionAt} = require('../assets/remotion/captions.cjs');
const {simulateSlab, contactTime} = require('../assets/remotion/physics.cjs');
const words = [{text:'Продаю', startMs:0, endMs:500, clip_index:0},
 {text:' покупаю', startMs:500, endMs:1100, clip_index:1}];
test('do not reveal words from the next clip early', () => {
  const pages = captionPages(words);
  assert.deepEqual(captionAt(pages, 250), [words[0]]);
  assert.deepEqual(captionAt(pages, 500), [words[1]]);
});
test('clear long pauses and stop at an earlier cut', () => {
  const pages = captionPages([words[0], {...words[1], startMs:5200, endMs:6000}]);
  assert.equal(captionAt(pages, 4000), null);
  assert.equal(captionAt(pages, 505, [{output_end:0.5}]), null);
  assert.equal(captionAt(pages, 5200)[0].clip_index, 1);
  assert.equal(captionAt([], 0), null);
});
test('use contact not release for impact and narration cues', () => {
  const states = simulateSlab({duration:3,releaseAt:1});
  const t = contactTime(states);
  assert.ok(t > 1.5 && t < 2);
  assert.equal(contactTime(states.slice(0,70)), Infinity);
});
test('same clip: respect a speaker change even without a pause or punctuation', () => {
  const line = words.map((w,i)=>({...w,clip_index:0,speaker:i ? 'B' : 'A'}));
  const pages = captionPages(line);
  assert.equal(pages.length,2);
  assert.equal(captionAt(pages,499)[0].speaker,'A');
  assert.equal(captionAt(pages,500)[0].speaker,'B');
  assert.equal(captionPages(line.map(w=>({...w,speaker:'B'}))).length,1);
});

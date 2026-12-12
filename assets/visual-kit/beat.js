// One event in output time for animation, result labels and Opus cues.
// Node: require('./beat.js'); browser: window.Beat. No timer or per-frame writes.
(function(root) {
  function clock(fps, frameCount) {
    if (!Number.isFinite(fps) || fps <= 0 || !Number.isSafeInteger(frameCount) || frameCount <= 0)
      throw new RangeError('Expected positive fps and frame count');
    function at(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Invalid event time');
      const frame = Math.max(0, Math.ceil(seconds * fps - 1e-8));
      if (frame >= frameCount) throw new RangeError('Event beyond last visible frame');
      return frame;
    }
    function between(begin, finish = begin) {
      if (finish < begin) throw new RangeError('Result before action');
      const start = at(begin), settle = at(finish);
      const done = f => f >= settle;
      const progress = f => f < start ? 0 : done(f) ? 1 : (f - start) / (settle - start);
      function titles(f) {
        // Only incompatible texts use this mask. Background images can crossfade.
        const x = progress(f);
        return [Math.max(0, 1 - 2*x), Math.max(0, 2*x - 1)];
      }
      function cue(when, sound) {
        if (!['start', 'settle'].includes(when) || !sound?.id || !sound.sound ||
            'frame' in sound || 't' in sound || 'time' in sound)
          throw new Error('Give id and sound; derive time only from the event');
        return {...sound, frame: when === 'start' ? start : settle};
      }
      return Object.freeze({start, settle, done, progress, titles, cue});
    }
    return Object.freeze({fps, frameCount, at, between});
  }
  const api = {clock};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Beat = api;
})(globalThis);

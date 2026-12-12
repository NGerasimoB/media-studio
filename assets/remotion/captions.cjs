// Use word times, not equal durations. Page boundaries stay fixed while seeking.
function captionPages(captions, maxCharacters = 36) {
  const pages = [];
  let page = [];
  for (const word of captions) {
    const joined = [...page, word].map((item) => item.text).join(' ').trim();
    if (page.length && (joined.length > maxCharacters ||
        word.clip_index !== page.at(-1).clip_index ||
        word.speaker !== page.at(-1).speaker || word.startMs - page.at(-1).endMs > 500)) {
      pages.push(page);
      page = [];
    }
    page.push(word);
    if (/[.!?]$/.test(word.text.trim())) {
      pages.push(page);
      page = [];
    }
  }
  if (page.length) pages.push(page);
  return pages;
}

// Do not carry a caption into another shot or a long silence.
function captionAt(pages, timeMs, clips = []) {
  let lo = 0, hi = pages.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (pages[mid][0].startMs <= timeMs) lo = mid + 1;
    else hi = mid;
  }
  if (!lo) return null;
  const page = pages[lo - 1], last = page.at(-1);
  const cut = clips[last.clip_index]?.output_end;
  const end = Math.min(last.endMs + 120, cut == null ? Infinity : cut * 1000);
  return timeMs < end ? page : null;
}

module.exports = {captionPages, captionAt};

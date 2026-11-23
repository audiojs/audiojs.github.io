// The emblem (index3.html, a prototype of the home): the mark, large, drawn live by the logo's own engine
// (audiojs/audio logo/mark.js, as the header's is by /bar.js) and printed as a guilloche, the engraving of a watch's
// dial. It moves as the playground under it does (its mark events): turning while it works, at the sound's pace while
// it plays or records, with the caret while it scrubs; under the hand it copies the pointer's sideways moves. No axis
// under it as it moves: the header's mark has one, a hairline at its size, a bar at this one. Where the engine can't
// load or draw, the still mark stays.
import('/audio/logo/mark.js').then(({ mark, sways }) => {
  const it = mark(document.querySelector('.emblem'), { favicon: false }, { window: 'hann', gradient: 'bartlett', print: 'guilloche', size: 1.5, gap: 8 })
  document.addEventListener('mark', ({ detail: { mode, turn } }) => {
    if (mode) it?.set({ ...sways[mode] ?? sways.rest, axis: 0 })
    if (turn) it?.turn(turn)
  }, true)
}, () => {})


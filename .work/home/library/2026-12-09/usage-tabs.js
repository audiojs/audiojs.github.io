// Usage's tabs' part of home/index.js, till 9 Dec 2026 (beside named(), which chose the tab the address names:
//   if (q?.matches('#start input[type=radio]')) q.checked = true, q.dispatchEvent(new Event('change', { bubbles: true })))
// (usage's code counted, nothing in it changed: a way's first panel the letters of its longest line, so a terminal's is
// as wide as that line on whole cells (home/index.css --chars); a file's code of two lines or more its numbers, one to a
// line, for the numbers' trial on the code's key to show beside it (home/variants/code-numbers.css), none on a
// terminal's)
for (const box of document.querySelectorAll('#start :is(pre, .run > .install)')) {
  const lines = box.textContent.split('\n'), code = box.querySelector(':scope > code')
  if (box.parentElement.matches('.run')) box.style.setProperty('--chars', Math.max(...lines.map(l => l.length)))
  if (code && lines.length > 1 && kindOf(code) === 'js') box.dataset.lines = lines.map((_, i) => i + 1).join('\n')
}
// (usage's tabs, where they are a row scrolled sideways: the one chosen, by a press or the keys, brought into sight in
// the row)
for (const way of document.querySelectorAll('#start .tabs input')) way.addEventListener('change', () => {
  const row = way.parentElement, tab = way.nextElementSibling, name = tab?.getClientRects().length ? tab : tab?.querySelector('h3')
  if (name && row.scrollWidth > row.clientWidth) name.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: still() ? 'instant' : 'smooth' })
})


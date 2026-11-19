// needs, from home/index.js: const repl = document.querySelector('audio-repl'), $ = id => document.querySelector(id),
// still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
// The presets under the playground (index.html .recipes): one pressed, its sound opens in the playground (the
// element's open(): a step of its history, the sound's own credit with it) and its edits are made on it (its
// data-edits: the editor's own calls, in order, parted by bars; edit(), each a step of its history), the page scrolled
// to the editor where it is not wholly in sight, at once where motion is reduced. So a press is 1 + its edits' steps,
// and Undo takes the edits back one by one, then the sound. The one whose sound is open marked; none for another sound.
// The element says no word when its sound changes (the reader may open, record or undo there): the page asks it which
// is open (sound()) as the row is pointed at, focused or comes into sight, and after a press. With no element, or one
// without these, a press does nothing and the opening sound's preset stays marked
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const presets = $('#recipes')
if (presets) {
  const all = [...presets.querySelectorAll('button.preset')]
  const mark = file => { for (const b of all) b.ariaPressed = String(b.value === file) }
  // (what the element says is open, but not while a preset's sound is on its way: it would say the one before)
  let opening = null
  const follow = () => typeof repl?.sound === 'function' && !opening && repl.sound().then(now => !opening && now && mark(now.file), () => {})
  presets.addEventListener('click', async e => {
    const preset = e.target.closest('button.preset')
    if (!preset || typeof repl?.open !== 'function' || typeof repl.edit !== 'function') return
    repl.scrollIntoView({ block: 'nearest', behavior: still() ? 'instant' : 'smooth' })
    mark(preset.value)
    const asked = opening = repl.open(preset.value), now = await asked
    if (opening === asked) opening = null
    if (now?.error) return follow()
    for (const call of preset.dataset.edits.split('|')) repl.edit(call.trim())
  })
  for (const on of ['pointerenter', 'focusin']) presets.addEventListener(on, follow)
  new IntersectionObserver(([at]) => at.isIntersecting && follow()).observe(presets)
  // (and each time the playground comes to rest: an undo, a sound of its own menu, a file dropped)
  repl?.addEventListener('mark', e => e.detail?.mode === 'rest' && follow())
}

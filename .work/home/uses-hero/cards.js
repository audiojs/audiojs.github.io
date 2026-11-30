// The cases in the opening, as they stood in home/index.js on 24 Nov 2026 (forms ?uses=hero and ?uses=hero-code, with
// uses-hero.css and uses-hero-code.css here; their checks, checks.mjs): a name's card by hand, placed by popoff's
// place() (`popoffs` the module's promise, `make` the home's element maker), a case as a preset on the sound open
// (sounded), and the case's code and the opening's editor kept one text. Out of the page since the owner chose the
// cases as a part of their own, unbound ("version 1 of hero works the best ... it must be unlinked from the hero").
// A case's words in its name's card (the owner, 22 Nov: "secondary description of example (like matchering etc - this
// can go in (i) icon tooltip)"; 23 Nov: "Each case should be hoverable-tooltip itself, no info icon needed"): what the
// case does, the tools it does the work of and its recording's credit, the page's own words copied with their links,
// beside the name while it is pointed at or its radio is reached by the keys; none after a press on it till the pointer
// leaves, as a tooltip; the radio is described by it for a screen reader. Only where a form of the cases takes those
// words out of sight and says so, and on which side (--card: home/variants/uses-hero.css). By hand, placed by popoff's own place(): a
// name is a radio's label, and a hover card's invoker (interestfor) is a button or a link in the browsers that have
// them, where popoff's own stand in for none
popoffs.then(m => {
  const scenes = document.querySelector('#uses .scenes'), list = scenes?.querySelector('.cases')
  if (!m?.place || !list) return
  const cards = new Map()
  // (the card showing and the name it is by; the name whose card is due; the name pressed)
  let card = null, by = null, due = null, held = null, wait = 0
  for (const scene of scenes.querySelectorAll('.scene')) {
    const key = scene.dataset.case, pick = list.querySelector(`:scope > #case-${key}`), said = [...scene.querySelectorAll('.what > p')]
    if (!pick || !said.length) continue
    const c = make('div', { className: 'does', id: `about-${key}`, popover: 'auto' }, said.map(p => p.cloneNode(true)))
    c.setAttribute('role', 'tooltip'), pick.setAttribute('aria-describedby', c.id)
    // (shut by Esc or a press elsewhere, the browser's own: it is no longer the one showing)
    c.addEventListener('toggle', e => { if (e.newState === 'closed' && card === c) card = by = null })
    cards.set(pick.labels[0], c), scenes.append(c)
  }
  const open = c => !!c?.matches(':popover-open')
  const near = t => !!t && (card?.contains(t) || by?.contains(t))
  const go = (after = 250) => { clearTimeout(wait); due = null; wait = setTimeout(() => { if (open(card)) card.hidePopover(); card = by = null }, after) }
  // (the next name's card takes the place of the one showing only once the pointer has rested on that name: crossing
  // it on the way to the card showing changes nothing. Where the form says (--card): right, beside the names of a
  // list, in the room it leaves, no name under it; top, over a name of a line of them)
  function come(name) {
    const c = cards.get(name)
    const side = getComputedStyle(list).getPropertyValue('--card').trim()
    if (!c || name === held || !side) return
    clearTimeout(wait), due = null
    if (c === card) return
    due = name
    wait = setTimeout(() => {
      due = null
      if (!name.isConnected) return
      if (open(card)) card.hidePopover()
      card = c, by = name
      // (names in a line, over the name; names in a list, by the name's line, past the longest of those over and under it)
      const r = name.getBoundingClientRect(), right = side === 'right' ? Math.max(...[...cards.keys()].map(n => n.getBoundingClientRect()).filter(o => o.left === r.left).map(o => o.right)) : r.right
      c.showPopover(), m.place(c, { left: r.left, right, width: right - r.left, top: r.top, bottom: r.bottom, height: r.height }, { side })
    }, 150)
  }
  scenes.addEventListener('pointerover', e => { const name = e.target.closest?.('.cases > label'); if (name) come(name); else if (near(e.target)) clearTimeout(wait), due = null })
  scenes.addEventListener('pointerout', e => { const to = e.relatedTarget; if (!held?.contains(to)) held = null; if ((card || due) && !near(to) && !due?.contains(to)) go() })
  list.addEventListener('pointerdown', e => { held = e.target.closest('label'); if (held) go(0) })
  // (the keys: a radio focused, but by a press on its own name, which holds its card back)
  list.addEventListener('focusin', e => { if (e.target.labels?.[0]) come(e.target.labels[0]) })
  list.addEventListener('focusout', () => go())
  // (placed once, where its name stood: gone as the page moves under it)
  for (const type of ['scroll', 'resize']) addEventListener(type, () => { if (card || due) go(0) }, { capture: true, passive: true })
})
// The cases and the opening's editor, one sound (the owner, 21 Nov: "the code reflects what's there in the hero example,
// - adding code ops adds them in the hero and vice-versa. Next, we can switch the example to next one"): the script of
// the case in sight is the editor's, <audio-repl>, a sound to the page as audio's <audio-sound> is (its parts under the
// code name it, index.html). An edit made in the editor is written in the case's code; what is typed in the code is
// the editor's a moment after the last key; a case chosen, its script as it was left is the editor's. Each case keeps
// its own script. With no script the cases read as written, and the editor opens on the first. In the form that makes
// the cases presets, a case chosen is its calls on the sound that is open
// A script's sound and what is made of it: its text to the close of its first audio(…) call, and the calls after it;
// null where it opens none that way
function sounded(code) {
  const at = code.search(/\baudio\s*\(/)
  if (at < 0) return null
  for (let i = code.indexOf('(', at), depth = 0, quote = ''; i < code.length; i++) {
    const ch = code[i]
    if (quote) { if (ch === '\\') i++; else if (ch === quote) quote = ''; continue }
    if (ch === "'" || ch === '"' || ch === '`') quote = ch
    else if (ch === '(') depth++
    else if (ch === ')' && !--depth) return [code.slice(0, i + 1), code.slice(i + 1)]
  }
  return null
}
{ const sound = document.querySelector('#sound'), scenes = document.querySelector('#uses .scenes')
  if (sound && scenes) {
    const codes = [...scenes.querySelectorAll('.scene')].map(sc => sc.querySelector('audio-code'))
    const picks = [...scenes.querySelectorAll('.cases > input')]
    const shown = () => codes[picks.findIndex(i => i.checked)]
    // (each case's script as the page writes it; a form of the cases that makes a case a preset says so, --preset:
    // home/variants/uses-hero.css)
    const written = codes.map(c => c?.value ?? c?.querySelector('pre')?.textContent ?? ''), list = scenes.querySelector('.cases')
    const preset = () => !!getComputedStyle(list).getPropertyValue('--preset').trim()
    let soon = 0
    sound.addEventListener('input', () => { const c = shown(); if (c && c.value != null && c.value !== sound.code) c.value = sound.code })
    scenes.addEventListener('input', e => { if (e.target !== shown()) return; clearTimeout(soon); soon = setTimeout(() => { sound.code = e.target.value }, 300) })
    for (const [i, pick] of picks.entries()) pick.addEventListener('change', () => {
      clearTimeout(soon)
      // A preset (the owner, 24 Nov: "cases should not open a file - they should apply a set of ops, like preset, to
      // current file - it will be immediately visible in the applied ops"): the sound the editor has open, whatever
      // it is, and this case's calls after it, in the place of those on it; one step of the editor's history
      const open = preset() && sounded(sound.code), made = open && sounded(written[i])
      if (made) return void (sound.code = open[0] + made[1])
      const c = shown(); if (c?.value != null) sound.code = c.value
    })
  } }


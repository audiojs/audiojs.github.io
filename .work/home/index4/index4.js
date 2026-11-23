// Use the editor's own rendered audio and Before switch for both versions.
// The same-origin workshop mirrors its visible chain so Undo, Before, replacing
// a file, or further edits in the waveform cannot leave a second player out of sync.
const repl = document.querySelector('.hero audio-repl')
const pair = document.querySelector('.speed-pair')
const original = pair.querySelector('[data-speed="original"]')
const slow = pair.querySelector('[data-speed="slow"]')
const caption = document.querySelector('.listen-label')
const recording = repl.querySelector('code').textContent.match(/audio\('([^']+)'\)/)[1].split('/').pop()
let head, observer, applying = false

function sync() {
  const steps = [...head.querySelectorAll('.chain-edit')]
  const before = head.querySelector('.before')
  const isExample = head.querySelector('.embed-sound-name')?.textContent === recording
  const isStretch = steps.length === 1 && /stretch.*1\.25/i.test(steps[0].getAttribute('aria-label')) &&
    !steps[0].hasAttribute('data-off') && !steps[0].hasAttribute('data-failed')
  if (steps.length || !isExample) applying = false
  const guided = isExample && (steps.length === 0 || isStretch) && !!before
  pair.hidden = !guided
  caption.textContent = guided ? 'Slow the voice' : 'Recording'
  const slower = isStretch && before?.getAttribute('aria-pressed') !== 'true'
  original.setAttribute('aria-pressed', String(!slower))
  slow.setAttribute('aria-pressed', String(slower))
  const busy = applying || (isStretch && before.hidden) || !!head.ownerDocument.querySelector('.play')?.disabled
  for (const button of [original, slow]) button.setAttribute('aria-disabled', String(busy))
}
function connect() {
  const doc = repl.querySelector('iframe')?.contentDocument
  const next = doc?.querySelector('.view-head')
  if (!next) return
  if (head !== next) {
    observer?.disconnect()
    head = next
    observer = new MutationObserver(sync)
    observer.observe(head, { subtree: true, childList: true, characterData: true, attributes: true,
      attributeFilter: ['aria-label', 'aria-pressed', 'hidden', 'data-off', 'data-failed'] })
    const play = doc.querySelector('.play')
    if (play) observer.observe(play, { attributes: true, attributeFilter: ['disabled'] })
  }
  sync()
}
repl.addEventListener('mark', connect)
connect()
pair.addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!head || !button || button.getAttribute('aria-disabled') === 'true') return
  const doc = head.ownerDocument
  // Compare from the beginning of the same phrase, including after a selection.
  // Use the waveform's Home shortcut and transport so there is only one playhead.
  doc.querySelector('.plot').dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }))
  if (button.getAttribute('aria-pressed') !== 'true') {
    if (head.querySelector('.chain-edit')) head.querySelector('.before').click()
    else {
      applying = true
      sync()
      repl.edit('stretch(1.25)')
    }
  }
  const play = doc.querySelector('.play')
  if (play.getAttribute('aria-label') === 'Play') play.click()
})
document.querySelector('.to-code').addEventListener('click', () => {
  document.querySelector('[name="example"][value="voice"]').checked = true
})

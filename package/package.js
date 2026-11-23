// A package's page (scripts/modules-page.mjs). Its Listen's still, pressed, asks for the editor (embed.js), which
// nothing asks for before: the element, in the page from the first, loads its frame as it is defined, in sight; the
// keys stay in its place. The editor not to be had, its script shows. Its contents, in the page's first column: the
// part in sight marked. (The line that installs it is copied by the home's script, as every .install is.)
for (const still of document.querySelectorAll('.listen .still')) still.onclick = () => {
  const player = still.parentElement
  import('/audio/playground/embed.js').catch(() => { player.dataset.failed = '' })
  still.remove()
  player.focus({ preventScroll: true })
}

const ways = [...document.querySelectorAll('.pkg .contents a[href^="#"]')].map(a => [a, document.getElementById(a.hash.slice(1))]).filter(([, part]) => part)
if (ways.length) {
  const mark = () => {
    const line = innerHeight / 3, at = ways.findLast(([, part]) => part.getBoundingClientRect().top <= line) ?? ways[0]
    for (const [a] of ways) a === at[0] ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')
  }
  let asked = 0
  addEventListener('scroll', () => { asked ||= requestAnimationFrame(() => { asked = 0; mark() }) }, { passive: true })
  mark()
}

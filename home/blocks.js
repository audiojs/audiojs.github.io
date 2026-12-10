// The home's blocks, each shown or not: a review's tool, as the variants' keys are (home/variants.js). The owner, 19
// Nov: "I would not want to \"just\" remove these parts from home - likely we still will need to design them later in
// shorter forms. Can we just provide a toggle to each of the blocks on the main - so that we can later add variants to
// them, but for now we can disable them?" A block is a section named by data-block, shown as it is written (`hidden`
// or not); the address says which stand otherwise (?show=library,modules, ?hide=faq), so a link shows the page as it
// was chosen, and a phone, which has no key, takes it there. This runs before the page's own script (its line in the
// head comes first), so what that measures is the page as chosen. The key, at the window's foot: a link a block, the
// address with that block the other way, the page loaded anew there (what the page lays out once it lays out for the
// blocks in sight)
const blocks = [...document.querySelectorAll('[data-block]')], url = new URL(location)
const said = key => (url.searchParams.get(key) ?? '').split(',').filter(Boolean)
const show = said('show'), hide = said('hide'), written = new Map(blocks.map(b => [b.dataset.block, !b.hidden]))
for (const b of blocks) b.hidden = show.includes(b.dataset.block) ? false : hide.includes(b.dataset.block) ? true : b.hidden

// the address with block `name` the other way: named only where it stands otherwise than written
function toggled(name) {
  const to = new URL(url), on = !blocks.find(b => b.dataset.block === name).hidden
  const next = { show: show.filter(n => n !== name), hide: hide.filter(n => n !== name) }
  if (on === written.get(name)) next[on ? 'hide' : 'show'].push(name)
  for (const [key, names] of Object.entries(next)) names.length ? to.searchParams.set(key, names.join(',')) : to.searchParams.delete(key)
  to.hash = on ? '' : blocks.find(b => b.dataset.block === name).id
  return to.pathname + to.search.replace(/%2C/g, ',') + to.hash
}

const key = Object.assign(document.createElement('details'), { className: 'blocks' })
key.append(Object.assign(document.createElement('summary'), { textContent: 'Blocks' }), ...blocks.map(b =>
  Object.assign(document.createElement('a'), { href: toggled(b.dataset.block), textContent: b.dataset.block, ariaPressed: String(!b.hidden) })))
// (No key of the site's ground beside it: the owner, 30 Nov, "The light/dark - keep dark style (as it is now), remove
// the selector"; dark and light, and in the light the opening's own ground, stood here from 22 Nov. The address
// still says a ground to who asks, ?theme=light, ?hero=light: the page's head)
const keys = Object.assign(document.createElement('div'), { className: 'keys' })
keys.append(key)
document.body.append(keys)

// The home's modules part (#modules), between its markers, on the sheet's dots: its head, the part's name and how
// many packages there are, the catalogue's search (a GET to /modules/ in ?q=, as modules/index.js reads one; typed
// into, home/index.js narrows the part in place) and the way to the catalogue; then every family and library but
// audio (the home's own part is audio's), by category, in two columns (.half, five and five, the two nearest as tall
// with every category opened; in each CATEGORIES' order). A category a fold, shut as written (a details: the keys, the browser's search in the page
// and a page with no script open it; home/index.js opens and shuts it): its summary its name and how many packages it
// holds, the page's sign; opened, its modules in CATEGORIES' order, a row each, one under another (.list) (the head's
// way to the catalogue the way there). Over the columns the categories again, a row of filters (.tags), which only the
// form without categories shows (home/variants/modules-flat.css). A
// module its link to its dossier, its icon (home/pictures/modules.js, the set named on the block, data-pics, its
// stylesheet in the home's head) and its name; beside them what it does in a line, its package's own words (.what:
// its line, what stands before its first dash or colon); the whole of it is its floater's, the link's description. An
// umbrella's packages under what it does, always open (the owner, 17 Nov: no sign, no fold): every one's name in its family,
// each the way to its dossier, what each does kept for the search (data-what); how many there are said to a
// screen reader by the list's name, the names themselves saying it to the eye. Its floater, hidden as written
// (home/index.js shows it by the pointer, or by the module whose link has the focus): its version and how many packages
// an umbrella covers, what it does whole (its line, what stands before its first dash or colon, marked in it: the
// opening's rows read it), the line that installs it, and the module in use as its README first shows it. And how many
// packages there are in all, wherever the home says (data-modules); and the most downloaded of them, with its count and
// its window (data-downloads)
// what a package does, said once: the umbrella's words left out (its packages, under it, say what is under it)
const gist = p => p.description.replace(/\s*(?:\u2014|:)\s*umbrella for @audio\/[\w-]+-\* atoms\s*\(([^)]*)\)/, ': $1')
// and in a line: what stands before its first dash, colon, semicolon or bracket, the runtimes left out (every package
// runs in each)
const brief = p => gist(p).split(/\s[\u2014\u2013]\s|:\s|;\s|\s\(/)[0].replace(/\s+(?:in|for)\s+(?:node|browser)\b.*$/i, '')
// A module in use, as its README first shows it: its first JavaScript block that does more than import (a shell block
// there installs it or sets up its repo), its paragraphs while they fit in five lines, the first whole however long,
// cut there at a whole line with … after; none where the README shows none. Its comments in the quieter ink
const SAMPLE = 5, bare = l => !l.trim() || /^\s*(?:import\b|\/\/)/.test(l)
const usage = p => {
  const code = [...p.readme.matchAll(/^```(?:js|javascript)[ \t]*\n([\s\S]*?)^```/gm)].map(m => m[1].replace(/\s+$/, '')).find(b => !b.split('\n').every(bare))
  if (!code) return null
  const out = []
  for (const lines of code.split(/\n[ \t]*\n/).map(g => g.split('\n'))) {
    if (!out.every(bare) && out.length + 1 + lines.length > SAMPLE) break
    out.push(...out.length ? [''] : [], ...lines)
  }
  return out.length > SAMPLE ? [...out.slice(0, SAMPLE), '\u2026'] : out
}
const said = l => l === '\u2026' ? `<i>${l}</i>` : esc(l).replace(/(^|\s)(\/\/.*)$/, '$1<i>$2</i>')
const many = n => `${n} ${n > 1 ? 'packages' : 'package'}`
const go = '<svg class="i" aria-hidden="true"><use href="#i-go"/></svg>'
// A module's icon, as drawn for it (home/pictures/modules.js: one box for all), inked by home/pictures/modules.css
// under the set's name on the block
const drawing = id => `<svg class="pic" viewBox="${drawn.pictures[id].viewBox}" aria-hidden="true">${drawn.pictures[id].svg}</svg>`
{
  const f = `${ROOT}index.html`, home = readFileSync(f, 'utf8'), byId = new Map(units.map(u => [u.id, u])), categories = Object.entries(CATEGORIES)
  const SHEET = '<link rel="stylesheet" href="/home/pictures/modules.css">'
  if (!home.includes(SHEET)) throw Error(`index.html: no stylesheet of the modules' pictures in its head (${SHEET})`)
  // (what it does: its line first, the rest after it)
  const does = p => { const what = gist(p), line = brief(p); return `<span class="line">${esc(line)}</span>${esc(what.slice(line.length))}` }
  const kin = q => `<li><a href="/modules/${q.short}/" data-what="${esc(gist(q))}">${esc(q.label)}</a></li>`
  const item = u => { const p = u.head, n = u.kin.length, use = usage(p); return `
          <li data-module="${u.id}" data-category="${slug(u.category)}"><a href="/modules/${p.short}/" aria-describedby="mod-${u.id}-about">${drawing(u.id)}<span class="name">${esc(p.short)}</span></a>
            <p class="what">${esc(brief(p))}</p>${n ? `
            <ul class="kin" aria-label="${esc(p.short)}: ${many(n)}">${u.kin.map(kin).join(' ')}</ul>` : ''}
            <div class="floater" id="mod-${u.id}" hidden><p class="of">${esc(p.version)}${n ? `, ${many(n)}` : ''}</p><p id="mod-${u.id}-about">${does(p)}</p><p class="get"><code>npm i ${p.name}</code></p>${use ? `<pre class="use"><code>${use.map(said).join('\n')}</code></pre>` : ''}</div></li>` }
  // (how tall a module's row is, in cells, at 1440 px: its room, half a cell over it and under it, and the taller of
  // its name's line, two cells, and what it does, its lines a cell and a half each, nudged down a quarter cell to the
  // name's middle, then its packages' lines, a cell each; some 56 letters of what it does to a line there and some 74
  // of its packages' names, the commas and spaces between them, in the 432 px beside the name)
  const lines = (letters, most) => Math.ceil(letters / most)
  const tall = u => Math.ceil((16 + Math.max(32, 4 + 24 * lines(brief(u.head).length, 56) + 16 * (u.kin.length ? lines(u.kin.reduce((n, q) => n + q.label.length + 2, -2), 74) : 0))) / 16)
  const modules = ids => `
              <ul class="list">${ids.map(id => item(byId.get(id))).join('')}
              </ul>`
  // (the categories in two columns, a box each, five and five: shut, as the page opens, every category is a row, so the
  // two are as long. Which stands in which, the two nearest as tall with every category opened (a category as tall as
  // its rows, as counted above; its own row the same in each, so left out), a tie to the order nearest CATEGORIES',
  // read down the first box, then the second (the fewest pairs read the other way round); in a box, CATEGORIES' order.
  // A category opened in one leaves the other where it was)
  const boxes = (() => {
    const n = categories.length, half = Math.ceil(n / 2), high = categories.map(([, ids]) => ids.reduce((s, id) => s + tall(byId.get(id)), 0)), sum = is => is.reduce((s, i) => s + high[i], 0)
    let best
    for (let m = 0; m < 1 << n; m++) {
      const one = [], two = []
      for (let i = 0; i < n; i++) (m >> i & 1 ? one : two).push(i)
      if (one.length !== half) continue
      const read = [...one, ...two], off = Math.abs(sum(one) - sum(two)), back = read.reduce((k, a, i) => k + read.slice(i + 1).filter(b => b < a).length, 0)
      if (!best || off < best.off || off === best.off && back < best.back) best = { off, back, one, two }
    }
    console.log(`modules: the home's two columns, every category opened, ${sum(best.one)} and ${sum(best.two)} cells of lists: ${[best.one, best.two].map(is => is.map(i => categories[i][0]).join(', ')).join(' | ')}`)
    return [best.one, best.two].map(is => is.map(i => categories[i]))
  })()
  const category = ([c, ids]) => `
          <section class="category">
            <details class="fold">
              <summary data-category-name="${esc(c)}"><h3>${esc(c)}<small>${tagged(c)}<span class="vh"> packages</span></small></h3><i class="sign" aria-hidden="true"></i></summary>${modules(ids)}
            </details>
          </section>`
  const field = `
      <header class="head">
        <h2 id="modules-title">Modules<span class="tag"><b data-modules>${count}</b><span class="vh"> packages</span></span></h2>
        <form class="find" action="/modules/" role="search"><input type="search" name="q" placeholder="Search by name or what it does" aria-label="Search the modules" autocomplete="off" spellcheck="false"><button type="submit"><span>Search</span>${go}</button></form>
        <a class="all" href="/modules/"><span>All modules</span>${go}</a>
      </header>
      <nav class="tags" aria-label="Modules by category"><button type="button" value="" aria-pressed="true">all<small>${categories.reduce((n, [c]) => n + tagged(c), 0)}</small></button>${categories.map(([c]) => `<button type="button" value="${slug(c)}" aria-pressed="false">${esc(c)}<small>${tagged(c)}</small></button>`).join('')}</nav>
      <p class="nothing" hidden>No module by that name or for that. Try fewer words.</p>
      <div class="mods" data-pics="${drawn.name}">${boxes.map(half => `
        <div class="half">${half.map(category).join('')}
        </div>`).join('')}
      </div>
      `
  writeFileSync(f, downloaded(between(home, 'modules', field).replace(/(<b data-modules>)\d+(<\/b>)/g, `$1${count}$2`)))
}
console.log(`modules: ${count} packages in ${units.length} units, ${Object.keys(CATEGORIES).length} categories`)

// The landing prototype (the owner, 18 Nov: "I think we could even make main page just landing, not diving into all
// details, eg modules section can be directly a separate page, same as tools and articles... On the main page we
// indeed could just have main modules categories that open the category on the dedicated module page... That's quite
// a big change - we would need a prototype for that"; and of usage: "the header with Intro, or Library, or Usage maybe,
// and vertical tabs looking like existing tabs ... Alternatively ... sections like we do for modules/tools etc - each
// section overviews the usage case").
// A page of its own beside the home, nothing of the home changed: node .work/home/landing/build.mjs (the dev server
// running) reads the home as it is served, takes its head, header, opening, about and foot as they are, and writes
// index.html here with what the home's parts come to as one part, Overview, a row a part of the site. Read off the
// home, none written here: every figure, every name, every line of code, every address, the ways' names and lines, the
// tools' line. Written here, as placeholders for the owner to replace: the head's line, the name "Overview", and the
// rows' lines on the library, the editor, the plugins, the articles and the modules. The code is not marked (the
// home's script does that, and is not loaded here), nor do the opening's words open their cards.
// Seen at /.work/home/landing/
import { createRequire } from 'node:module'
import { writeFileSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(fileURLToPath(new URL('../../../', import.meta.url)))('playwright')
const HOME = process.env.HOME_URL ?? 'http://localhost:8123/'
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(HOME, { waitUntil: 'domcontentloaded' })
const home = await page.evaluate(() => {
  const q = (s, at = document) => at.querySelector(s), all = (s, at = document) => [...at.querySelectorAll(s)], text = e => e?.textContent.trim().replace(/\s+/g, ' ') ?? ''
  const demo = use => { const d = q(`#start .demo[data-use="${use}"]`); return { run: q('.run', d).innerHTML, say: q('.say', d).innerHTML, refs: q('.refs', d).innerHTML } }
  const tab = use => { const l = q(`#start label[for="use-${use}"]`); return { name: q('h3', l).innerHTML, line: text(q('p', l)), marks: q('.with', l).outerHTML } }
  return {
    head: document.head.innerHTML, header: q('header.site-bar').outerHTML, hero: q('section.hero').outerHTML, about: q('#about').outerHTML, foot: q('footer.foot').outerHTML, sprite: all('body > svg, main > svg').map(s => s.outerHTML).join('\n'),
    uses: Object.fromEntries(['js', 'sh', 'mcp', 'html', 'pkg', 'app'].map(u => [u, { ...tab(u), ...demo(u) }])),
    modules: { count: text(q('#modules [data-modules]')), categories: all('#modules .shelf').map(s => ({ name: text(q('.words h3 a', s)), href: q('.words h3 a', s).getAttribute('href'), count: text(q('.words h3 small', s)).replace(/\D+$/, ''), some: all('li[data-module] .name', s).slice(0, 4).map(text) })) },
    tools: { count: text(q('#tools h2 .tag b, #tools h2 .tag')).replace(/\D+/g, ''), line: q('#tools .head p')?.innerHTML ?? '', shelves: all('#tools .shelf').map(s => ({ name: text(q('.words h3 a', s)), href: q('.words h3 a', s).getAttribute('href'), count: text(q('.words h3 small', s)).replace(/\D+$/, ''), some: all('.tiles .t-name', s).slice(0, 4).map(text) })) },
    lab: { count: text(q('#lab h2 .tag')).replace(/\D+/g, ''), some: all('#lab ol > li').slice(0, 3).map(l => ({ name: text(q('h3', l)), href: q('a', l).getAttribute('href') })) },
    plugins: text(q('.numbers li:nth-child(2) b, .numbers li:nth-child(2)')),
    numbers: all('.numbers li a').map(a => ({ figure: text(q('b', a)), what: text(a).replace(text(q('b', a)), '').trim(), href: a.getAttribute('href') })),
    go: q('#modules .head .all svg')?.outerHTML ?? '',
  }
})
await browser.close()

const go = home.go
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const plug = home.numbers.find(n => /plugins/.test(n.what)) ?? { figure: '', what: 'plugins in audio', href: '/modules/' }
// the library's ways, three: the one package, audio, in a script, in the terminal, handed to an agent (the owner, 19
// Nov: "the first must come \"Library\", which would feature our audio/cli/mcp, since all that is a library")
const WAYS = ['js', 'sh', 'mcp']
const way = use => { const u = home.uses[use]; return `
            <li class="way"><h4>${u.name}</h4><p>${esc(u.line)}</p><div class="run">${u.run}</div></li>` }
const row = (id, name, count, line, some, href, to, under = '') => `
        <div class="shelf" id="over-${id}">
          <div class="words"><h3><a href="${href}">${name}</a>${count ? `<small>${count}</small>` : ''}</h3></div>
          <p class="line">${line}</p>
          <ul class="some">${some}</ul>
          <a class="all" href="${href}"><span>${to}</span>${go}</a>${under}
        </div>`
const li = (name, href, n) => `<li><a href="${href}">${esc(name)}</a>${n ? `<small>${n}</small>` : ''}</li>`

// The parts in the owner's order (19 Nov): the library first, the editor, the plugins, the articles, the utilities
// ("we overdid tools a bit ... it's utils"), the modules last ("even more secondary")
const middle = `
    <section class="part" id="over" aria-labelledby="over-title">
      <div class="over wrap">
        <header class="head">
          <h2 id="over-title">Overview</h2>
          <p>Each a page of its own; here, what it holds and the way to it.</p>
        </header>
        <div class="shelves">${[
          row('library', 'library', '', `One package, <code>audio</code>: in a script, in the terminal, handed to an agent.`, '', '/modules/audio/', 'The library', `
          <ul class="ways">${WAYS.map(way).join('')}
          </ul>`),
          row('editor', 'editor', '', `${esc(home.uses.html.line)}: a sound, its edits as a chain, the code they are. ${esc(home.uses.app.line)}.`, `<li><a href="/audio/playground/">in the browser</a></li>`, '/audio/playground/', 'Open the editor'),
          row('plugins', 'plugins', plug.figure, `What plugs into <code>audio</code>: effects, repairs, instruments. In a script, in the editor; as a VST3 or CLAP plugin on macOS, experimentally.`, home.modules.categories.filter(c => /effects|repair|time|synthesis/.test(c.name)).map(c => li(c.name, c.href, c.count)).join(''), plug.href, 'All plugins'),
          row('articles', 'articles', home.lab.count, `How audio is drawn, heard and edited in a page, worked through.`, home.lab.some.map(a => li(a.name, a.href)).join(''), '/lab/', 'All articles'),
          row('utils', 'utils', home.tools.count, home.tools.line, home.tools.shelves.map(s => li(s.name, s.href, s.count)).join(''), '/util/', `All ${home.tools.count} utils`),
          row('modules', 'modules', home.modules.count, `${esc(home.uses.pkg.line)}, the units everything above is made of, by what they are for.`, home.modules.categories.map(c => li(c.name, c.href, c.count)).join(''), '/modules/', 'All modules'),
        ].join('')}
        </div>
      </div>
    </section>
${home.about}`

const css = readFileSync(new URL('./landing.css', import.meta.url), 'utf8')
const html = `<!doctype html>
<html lang="en">
<head>
${home.head.replace(/<title>[^<]*<\/title>/, '<title>audio: the landing, a prototype</title>').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '').replace(/<script[^>]*src="\/home\/(index|variants)\.js"[^>]*><\/script>/g, '').replace(/<link rel="canonical"[^>]*>/, '')}
  <meta name="robots" content="noindex">
  <style>${css}</style>
</head>
<body>
  ${home.header}
  <main id="main">
    ${home.hero}
    <div class="sheet">${middle}
    </div>
  </main>
  ${home.foot}
  ${home.sprite}
  <script type="module">
    // the title's mark, as the home draws it
    import('/audio/logo/mark.js').then(({ mark, sways }) => { const at = document.querySelector('.title-mark'), it = at && mark(at, { favicon: false, area: document.querySelector('#title') }); if (it) document.addEventListener('mark', ({ detail: { mode, turn } }) => { if (mode) it.set({ ...(sways[mode] ?? sways.rest), axis: 0 }); if (turn) it.turn(turn) }, true) }, () => {})
  </script>
</body>
</html>
`
writeFileSync(new URL('./index.html', import.meta.url), html)
console.log('landing: written,', html.length, 'bytes;', home.modules.categories.length, 'categories,', home.tools.shelves.length, 'tool shelves,', home.lab.some.length, 'articles, plugins', plug.figure)

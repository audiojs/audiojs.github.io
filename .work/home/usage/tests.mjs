// The checks that held usage's earlier forms (bare, its stripe with the foot's closing banner, across as a variant),
// copied from scripts/home-test.mjs when the across form was written into the page (the owner, 17 Nov). Kept to
// read, not run: they lean on the test's own setup (open, check, ruled, page) and on the forms' files beside this one

      // usage, the sheet's first part, in its own form, bare (the owner, 17 Nov: bare is the form): no head, nothing of
      // a band, a line, a terminal or bands in it; its name kept for a screen reader and the page's outline alone
      // (.vh); the part's ground from the sheet's very top, no band, no rule, the first tab a step under it; the command
      // the library's first, before its import, a black panel of the code's, as wide, the mono, whole in it, pressed
      // to copy (said so a moment, then itself again); each way's references at its foot. Its second key, stripe: at
      // its top a row of the site's pulses as wide as the sheet, on the opening's dark at its foot, a small step of the
      // scale tall, as dense as the foot's bands, the first tab where it was; and at the page's foot the closing banner,
      // as wide as the sheet: its name on the cyan, a line on the grey, the command on two bands, pressed to copy; the
      // address saying so; the first key, bare again, no stripe, no banner at the foot. And the stripe by the address
      const ink = v => page.evaluate(v => { const p = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.body.append(p); const k = getComputedStyle(p).color; p.remove(); return k }, v)
      const [dark, grey] = [await ink('var(--dark)'), await ink('var(--grey)')]
      const pick = async (k, name) => { await page.locator('#start > .pick button').nth(k).click(); await page.waitForFunction(name => name ? document.querySelector('#start').dataset.variant === name && [...document.styleSheets].some(s => s.href?.endsWith(`/home/variants/start-${name}.css`) && s.cssRules.length) : !('variant' in document.querySelector('#start').dataset), name); await page.waitForTimeout(200) }
      const usage = () => page.evaluate(() => { scrollTo(0, 0); const r = e => e.getBoundingClientRect(), c = getComputedStyle, q = s => document.querySelector(s), s = q('#start'), sheet = q('.sheet'), h2 = s.querySelector('h2'), wrap = s.querySelector(':scope > .wrap'), lib = s.querySelector('.demo[data-use="js"]'), cmd = lib.querySelector(':scope > .install'), first = lib.querySelector('pre.first'), seen = e => e.checkVisibility({ visibilityProperty: true }) && r(e).width > 1, d = s.querySelector('.divide'), close = q('.foot .closing'), bars = close.querySelector('.bars'), pane = c(close, '::after')
        return { head: !s.querySelector('.head, #install, .get, .bars'), h2: [h2.matches('.vh'), Math.round(r(h2).width), Math.round(r(h2).height)].join(), top: Math.round(r(wrap).top - r(sheet).top - parseFloat(c(sheet).paddingTop)), under: Math.round(r(s.querySelector('.tabs label')).top - r(sheet).top),
          cmd: seen(cmd) && lib.firstElementChild === cmd && r(cmd).bottom <= r(first).top && [cmd.textContent.replace(/\s+/g, ' ').trim(), c(cmd).backgroundColor === c(first).backgroundColor, /Geist Mono/.test(c(cmd).fontFamily), Math.round(r(cmd).width) === Math.round(r(first).width), cmd.scrollWidth <= cmd.clientWidth].join(), refs: s.querySelectorAll('.demo > ul.refs').length,
          stripe: d.getClientRects().length > 0 && { n: d.children.length, across: [r(d).left - r(sheet).left, r(sheet).right - r(d).right, r(d).top - r(sheet).top].map(Math.round).join(), tall: Math.round(r(d).height), pitch: r(d).width / d.children.length, band: bars.getClientRects().length ? r(bars).width / 48 : 0, ground: c(d).backgroundColor },
          close: close.getClientRects().length > 0 && { wide: [r(close).left - r(sheet).left, r(sheet).right - r(close).right].map(Math.round).join(), name: close.querySelector('h2').textContent, pane: pane.backgroundColor, ground: c(close).backgroundColor, line: close.querySelector(':scope > p').textContent.trim().length > 20, box: bars.querySelector('.plug').textContent.replace(/\s+/g, ' ').trim(), rows: [...bars.querySelectorAll('.stripe')].map(w => w.children.length).join(), right: Math.round(r(close).right - r(bars).right) },
          named: s.querySelector(':scope > .pick .pick-name')?.textContent, at: new URL(location).searchParams.get('start') } })
      const bare = await usage(), named = [await page.getByRole('region', { name: 'Usage' }).count(), await page.getByRole('heading', { level: 2, name: 'Usage' }).count()].join()
      await page.evaluate(() => navigator.clipboard.writeText(''))
      const press = page.locator('#start .demo[data-use="js"] > .install'), wide = await press.evaluate(b => b.offsetWidth)
      await press.click()
      const pressed = [await page.evaluate(() => navigator.clipboard.readText()), (await press.textContent()).trim(), await press.evaluate(b => b.offsetWidth) === wide].join()
      await page.waitForTimeout(1600)
      const after = (await press.textContent()).replace(/\s+/g, ' ').trim()
      check(bare.head && bare.h2.startsWith('true,') && named === '1,1' && bare.top === 0 && bare.under <= 48 && !bare.stripe && !bare.close && bare.named === 'bare' && !bare.at, `usage as written, bare: no head (no band, line, terminal nor bands in it), its name for a screen reader and the outline (${bare.h2}; region and heading ${named}); its ground from the sheet's top, no band, no rule (${bare.top} px), the first tab ${bare.under} px under the opening; no stripe, no banner at the foot`)
      check(bare.cmd === '$ npm i audio,true,true,true,true' && pressed === 'npm i audio,Copied,true' && after === '$ npm i audio' && bare.refs === 6, `the command the library's first, a black panel of the code's as wide as its least use's, whole (${bare.cmd}); pressed, copied (${pressed}), then itself again; each way's references at its foot (${bare.refs})`)
      { await pick(1, 'stripe'); await page.waitForFunction(() => document.querySelector('#start .divide').children.length, null, { timeout: 10000 }).catch(() => {})
        const stripe = await usage()
        await page.evaluate(() => navigator.clipboard.writeText('')), await page.locator('.foot .closing .plug').click()
        const copied = await page.evaluate(() => navigator.clipboard.readText())
        await pick(0, ''); const plain = await usage()
        check(stripe.stripe && stripe.stripe.across === '0,0,0' && stripe.stripe.tall === 8 && stripe.stripe.n > 48 && Math.abs(stripe.stripe.pitch - stripe.stripe.band) < .15 && stripe.stripe.ground === dark && stripe.under === bare.under && stripe.named === 'stripe' && stripe.at === 'stripe', `its second key, stripe: at the part's top, on the opening's dark at its foot (${stripe.stripe?.ground}), a row of ${stripe.stripe?.n} pulses as wide as the sheet (${stripe.stripe?.across} px off its edges and its top), ${stripe.stripe?.tall} px tall, as dense as the foot's bands (${stripe.stripe?.pitch?.toFixed(2)} px to their ${stripe.stripe?.band?.toFixed(2)}); the first tab where it was (${stripe.under} px); the address ?start=stripe`)
        check(stripe.close && stripe.close.wide === '0,0' && stripe.close.name === 'Install' && stripe.close.pane === 'rgb(21, 123, 143)' && stripe.close.ground === grey && stripe.close.line && stripe.close.box === 'npm i audio' && stripe.close.rows === '48,48' && stripe.close.right === 0 && copied === 'npm i audio' && !plain.stripe && !plain.close && plain.at === null, `with the stripe, the page's closing banner at its foot, as wide as the sheet (${stripe.close?.wide}): its name on the cyan (${stripe.close?.name}), a line on the grey, the command on two bands of ${stripe.close?.rows} pulses at its right edge (${stripe.close?.box}), pressed, copied; the first key, bare again, no stripe, no banner at the foot`) }
      { const { page: linked, errors: threw, context: other } = await open('/?start=stripe')
        await linked.waitForFunction(() => document.querySelector('#start')?.dataset.variant === 'stripe' && [...document.styleSheets].some(s => s.href?.endsWith('/home/variants/start-stripe.css') && s.cssRules.length), null, { timeout: 10000 }).catch(() => {})
        const said = await linked.$eval('#start .divide', d => d.getClientRects().length > 0)
        check(said && !threw.length, `usage's stripe asked for by the address, ?start=stripe`)
        await other.close() }

// ----
    // usage (start): the ways audiojs is used. No head, its name for a screen reader (above). The six ways in a list at its left,
    // each its name and a line on it, kept under the window's top; at their right the way chosen (the first as the
    // page opens; a press or the arrows choose another: radios), a lamp after its name: its least use on a black
    // panel, what is audiojs's in the cyan; a few words on the way; its main uses side by side, as cards, each a line
    // over its code on a black panel; its references. What audio adds to its packages is said in the library's few words
    const start = await page.$eval('#start', s => { const r = e => e.getBoundingClientRect(), c = getComputedStyle, labels = [...s.querySelectorAll('.tabs label')], demos = [...s.querySelectorAll('.demos .demo')]
      return { name: s.querySelector('h2').textContent.trim(), ways: labels.map(l => l.querySelector('h3').textContent).join(), face: (size => labels.every(l => { const h = c(l.querySelector('h3')); return /Geist/.test(h.fontFamily) && !/Mono/.test(h.fontFamily) && h.fontWeight === '600' && h.fontSize === size && l.querySelector('h3 .slash')?.textContent === '/' && +c(l.querySelector('h3 .slash')).opacity === .5 }))((p => { const i = Object.assign(document.createElement('i'), { style: 'font-size: var(--text-xl)' }); s.append(i); const k = c(i).fontSize; i.remove(); return k })()), ruled: labels.map(l => { const a = c(l, '::after'), t = r(l); return +(a.backgroundColor === c(s.closest('.sheet')).backgroundColor && parseFloat(a.left) === -8 && parseFloat(a.top) === -1 && Math.abs(t.height / 16 - Math.round(t.height / 16)) < .01) }).join('') + ' ' + labels.map(l => +(ruled(l).width === '1px')).join(''), lines: labels.every(l => { const w = l.querySelector('p').textContent.trim(); return /^[A-Z][^.]*[^.]$/.test(w) && w.split(/\s+/).length >= 2 && w.split(/\s+/).length <= 4 }), sticky: c(s.querySelector('.tabs')).position, lamp: labels.map(l => +(c(l.querySelector('h3'), '::after').scale === '1')).join(''), shown: demos.map(d => +!!d.getClientRects().length).join(''), says: demos.map(d => d.querySelector('pre.first').dataset.says).join(), first: demos.map(d => d.querySelector('pre.first').textContent.trim().split('\n').length).join(''), say: demos.every(d => d.querySelector('.say').textContent.trim().length > 40), cases: demos.map(d => d.querySelectorAll('.cases > li').length), told: demos.every(d => [...d.querySelectorAll('.cases > li')].every(li => li.querySelector(':scope > p').textContent.trim().length > 15 && li.querySelector(':scope > pre > code').textContent.trim())),
        refs: demos.map(d => [...d.querySelectorAll(':scope > ul.refs > li > a.out')].map(a => [a.textContent.trim(), a.getAttribute('href'), !!a.querySelector('svg use[href="#i-out"]')])), ended: demos.every(d => d.lastElementChild.matches('ul.refs') && !d.querySelector(':scope > a.out')), dark: [...demos[0].querySelectorAll('pre')].map(p => c(p).backgroundColor).join('|'), beside: r(labels[0]).right <= r(demos[0]).left, sides: (cs => { const rows = Object.values(Object.groupBy(cs, li => Math.round(r(li).top))); return cs.every(li => r(li.querySelector('p')).bottom <= r(li.querySelector('pre')).top && c(li).borderTopWidth === '0px' && li.querySelector('pre').scrollWidth <= li.querySelector('pre').clientWidth) && rows.every(w => new Set(w.map(li => Math.round(r(li.querySelector('pre')).top))).size === 1 && new Set(w.map(li => Math.round(r(li.querySelector('pre')).bottom))).size === 1) && `${new Set(cs.map(li => Math.round(r(li).left))).size}×${rows.length}` })([...demos[0].querySelectorAll('.cases > li')]),
        imported: demos[0].querySelector('pre.first').textContent.split('\n')[0], polyfill: demos[0].querySelector('.cases > li:last-child pre').textContent.split('\n')[0], list: labels.every((l, i) => !i || r(l).top >= r(labels[i - 1]).bottom - 1), in: r(demos[0]).right <= r(s.querySelector('.begin')).right + 1,
        adds: demos[0].querySelector('.say').textContent, block: !!s.querySelector('.adds'),
        named: demos[2].querySelector('.say').textContent, pkgs: [...demos[2].querySelectorAll('pre > code')].map(k => [...k.textContent.matchAll(/'((?:@audio\/)?[\w-]+)(?:\/polyfill)?'/g)].map(m => m[1])).flat().join() } })
    // (each way ends with its references, in one row: the few a reader of it needs next, each with the page's
    // out-arrow, each answering, its anchor in the page it leads to: the site's here, GitHub's there, npm's by its
    // registry, npmjs.com answering a script with its bot wall; an address of another site asked once more a second
    // later where it answers otherwise: its rate limits are not the link's)
    const answers = await Promise.all(start.refs.flat().map(async ([said, href]) => { const url = new URL(href, base), npm = /^https:\/\/www\.npmjs\.com\/package\/(.+)$/.exec(url.href), ask = () => fetch(npm ? `https://registry.npmjs.org/${npm[1]}` : url.href.split('#')[0], { headers: { 'user-agent': 'Mozilla/5.0' } }).catch(() => null), first = await ask(), r = first?.ok || url.origin === new URL(base).origin ? first : await new Promise(go => setTimeout(go, 1000)).then(ask), text = r?.ok ? await r.text() : ''; return [said, href, r?.status, !url.hash || text.includes(`id="${url.hash.slice(1)}"`)] }))
    const startLost = answers.filter(a => a[2] !== 200 || !a[3])
    check(start.name === 'Usage' && start.ways === '/audio,/cli,/modules,/repl,/mcp,/app' && start.face && start.ruled === '111111 011111' && start.lines && start.sticky === 'sticky' && start.lamp === '100000' && start.shown === '100000' && start.says === 'js,sh,js,editor,mcp,sh' && start.first === '212111' && start.imported === "import audio from 'audio'" && start.polyfill === "import 'audio/polyfill'" && start.say && start.cases.join() === '4,3,3,1,3,1' && start.told && start.dark === Array(5).fill('rgb(29, 29, 29)').join('|') && start.beside && start.sides === '2×2' && start.list && start.in && !startLost.length, `start: its ways a list kept in sight, each named as a path, in the page's face, at the heavier weight, its slash half as strong, at the group's size, its line three or four words, no full stop (${start.ways}), each a tab, whole cells, its ground the sheet's, covering the dots from half a cell into the margin, a rule between two and none over the first nor under the last (${start.ruled}), a lamp after the one chosen; beside them the way chosen: its least use on a black panel, the library's its import over it, a few words on it, its main uses (${start.cases.join(', ')}: the library's the three edits and the polyfill), side by side as cards, the library's ${start.sides}, each a line over its code, the panels of a row on one line top and foot, no line of code past its panel`)
    check(start.ended && start.refs.map(r => r.length).join() === '5,3,5,3,3,1' && start.refs.flat().every(r => r[2]) && !startLost.length, `each way ends with its references in one row (${start.refs.map(r => r.length).join(', ')}), each with the out-arrow, each answering, its anchor there: ${answers.map(a => `${a[0]} ${a[2]}${a[1].includes('#') ? ' #' : ''}`).join(', ')}${startLost.length ? `; not ${startLost.map(a => a[1]).join(', ')}` : ''}`)
    check(/\bpaging\b.*\bstreaming\b.*\bnon-destructive\b/.test(start.adds) && !start.block, `what audio adds to its packages said in the library's few words, no block of it`)
    // (the packages: how they are named, a family under @audio, its parts each a package, a library by its own name; the
    // code theirs: the @audio packages and the library of audiojs it names)
    check(/@audio\b/.test(start.named) && /@audio\/[\w-]+-[\w-]+/.test(start.named) && /\bweb-audio-api\b/.test(start.named) && start.pkgs.split(',').every(n => /^(@audio\/[\w-]+|web-audio-api)$/.test(n)) && start.pkgs.includes('@audio/decode'), `the packages named and found: ${start.pkgs}`)
    // (each way's signs at its tab's right end on its name's line, favicon-sized, 16 px: the library's the runtimes'
    // own marks (home/runtimes/, as about's), the others one sign each of the set the list names, "way"
    // (home/pictures/ways.js), drawn as the page has them; quiet, the chosen tab's at the full ink; the tabs no taller
    // for them, whole cells)
    { const { default: drawn } = await import('/Users/div/projects/audiojs.github.io/home/pictures/ways.js')
      const signs = await page.$eval('#start .tabs', t => { const r = e => e.getBoundingClientRect(), c = getComputedStyle, ink = v => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); t.append(i); const k = c(i).color; i.remove(); return k }
        return { set: t.dataset.pics, soft: ink('var(--on-leaf-3)'), full: ink('var(--on-leaf)'), tabs: [...t.querySelectorAll('label')].map(l => { const w = l.querySelector(':scope > .with'), h = l.querySelector('h3')
          return { keys: [...w.children].map(e => e.matches('img') ? e.getAttribute('src').replace(/^\/home\/runtimes\//, '') : e.dataset.pic).join('+'), svgs: [...w.querySelectorAll('svg')].map(s => [s.dataset.pic, s.innerHTML]), hidden: w.ariaHidden, size: [...w.children].every(e => Math.round(r(e).width) === 16 && Math.round(r(e).height) === 16), line: r(w).top >= r(h).top - 1 && r(w).bottom <= r(h).bottom + 1, end: Math.abs(r(w).right - (r(l).right - parseFloat(c(l).paddingRight))) < 1, ink: c(w).color, tall: r(l).height } }) } })
      const keys = signs.tabs.map(s => s.keys).join(), same = svg => svg.replace(/<(\w+)([^>]*?)\s*\/>/g, (_, tag, at) => `<${tag}${at}></${tag}>`), own = signs.tabs.every(s => s.svgs.every(([k, svg]) => drawn.pictures[k] && same(drawn.pictures[k].svg) === svg)), tall = new Set(signs.tabs.map(s => s.tall))
      check(signs.set === drawn.name && keys === 'browser.svg+node.png+deno.svg+bun.svg,terminal,blocks,web,agent,laptop' && own && signs.tabs.every(s => s.hidden === 'true' && s.size && s.line && s.end) && signs.tabs[0].ink === signs.full && signs.tabs.slice(1).every(s => s.ink === signs.soft) && tall.size === 1 && [...tall][0] % 16 === 0, `each way's signs at its tab's right end on its name's line, 16 px (${keys}); the drawn ones the "${signs.set}" set's as drawn; the chosen tab's in the full ink, the others the soft; every tab ${[...tall].join('/')} px, whole cells`) }

// ----
    // (usage's form across (?start=across, home/variants/start-across.css): the six ways a row of six columns across the
    // content, the same radios; each its path and the one line the page has on it, its picture of the set "use" drawn
    // in (line only, no word in it, the cyan once at most, as many shapes as the set draws); the columns whole cells
    // from the content's left edge, the last ending on its right edge where the six stand whole, a rule between two
    // and none before the first; the row's top and height on dot rows and whole cells; the six pictures whole cells,
    // their feet on one line; the small signs out of sight; the one chosen in the ink, the lamp lit, its picture in the
    // ink and its cyan the sheet's, the others' the third ink, no cyan; a press on another, then an arrow key, choose
    // and show what each shows under the row, from the content's left edge, its cards across the content. At 1440 and
    // 1920 the row whole; at 390 scrolled sideways, the page no wider than the window, the way chosen brought into sight)
    const { default: usePics } = await import('../home/pictures/uses.js')
    for (const [width, height, phone] of [[1440, 900], [1920, 1080], [390, 844, true]]) {
      const context = await browser.newContext({ viewport: { width, height }, ...(phone ? { isMobile: true, hasTouch: true } : {}) }), other = await context.newPage()
      await other.goto(base + '/?start=across')
      await other.waitForFunction(() => document.querySelector('#start')?.dataset.variant === 'across' && [...document.styleSheets].some(s => s.href?.endsWith('/home/variants/start-across.css') && s.cssRules.length), null, { timeout: 10000 }).catch(() => {})
      await other.evaluate(() => document.fonts.ready)
      const lay = () => other.evaluate(([drawn, phone]) => {
        const r = e => e.getBoundingClientRect(), c = getComputedStyle, cell = parseFloat(c(document.body).getPropertyValue('--dot'))
        const at = v => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.querySelector('#start').append(i); const k = c(i).color; i.remove(); return k }
        const wrap = r(document.querySelector('#start > .wrap')), sheet = r(document.querySelector('.sheet')), row = document.querySelector('#start .tabs'), labs = [...row.querySelectorAll('label')], cols = labs.map(r)
        const off = v => { const k = v / cell; return Math.abs(k - Math.round(k)) * cell }, scrolled = c(row).overflowX !== 'visible' && row.scrollWidth > row.clientWidth + 1, sx = row.scrollLeft
        const pics = labs.map(l => l.querySelector('.art .pic')), boxes = pics.map(p => p && r(p)), shown = labs.findIndex(l => l.previousElementSibling.checked)
        const ink = e => e.classList.contains('fl') ? c(e).fill : c(e).stroke
        return { scrolled, over: document.documentElement.scrollWidth - innerWidth,
          names: labs.map(l => l.querySelector('h3').textContent).join(), lines: labs.every(l => l.querySelectorAll('p').length === 1 && l.querySelector('p').offsetHeight > 0),
          cells: cols.map(k => +(k.width / cell).toFixed(2)).join(' '), one: new Set(cols.map(k => Math.round(k.top))).size === 1,
          edges: cols.every(k => off(k.left + sx - wrap.left) < .5 && off(k.width) < .5) && Math.abs(cols[0].left + sx - wrap.left) < .5 && (scrolled || Math.abs(cols[5].right - wrap.right) < .5),
          rows: off(cols[0].top - sheet.top) < .5 && off(cols[0].height) < .5,
          rules: c(labs[0], '::before').content === 'none' && labs.slice(1).every((l, i) => c(l, '::before').borderRightWidth === '1px' && Math.abs(r(l).left - cols[i].right) < .5 && c(l, '::before').left === '-1px'),
          pics: pics.map(p => p?.dataset.pic).join(), drawn: pics.every(p => p && p.getAttribute('viewBox') === drawn[p.dataset.pic]?.viewBox && p.querySelectorAll('*').length === (drawn[p.dataset.pic].svg.match(/<[a-z]/g) ?? []).length && !p.querySelector('text') && p.querySelectorAll('.cy').length <= 1),
          sizes: boxes.map(b => b && `${Math.round(b.width)}×${Math.round(b.height)}`).join(' '), whole: boxes.every(b => b && off(b.width) < .5 && off(b.height) < .5 && b.width > 0), feet: new Set(boxes.map(b => b && Math.round(b.bottom))).size === 1,
          signs: [...row.querySelectorAll('.with')].every(w => c(w).display === 'none'),
          chosen: shown, lit: c(labs[shown].querySelector('h3')).color === at('var(--on-leaf)') && c(labs[shown].querySelector('h3'), '::after').scale === '1' && c(pics[shown]).color === at('var(--on-leaf)') && [...pics[shown].querySelectorAll('.cy')].every(e => ink(e) === at('var(--leaf-hot)')),
          quiet: pics.every((p, i) => i === shown || c(p).color === at('var(--on-leaf-3)') && [...p.querySelectorAll('.cy')].every(e => ink(e) === c(p).color)),
          seen: (() => { const d = document.querySelector(`#start .demo[data-use="${labs[shown].htmlFor.slice(4)}"]`), b = r(d), cases = d.querySelector('.cases'); return c(d).display === 'block' && b.top >= cols[0].bottom && Math.abs(b.left - wrap.left) < .5 && (phone || !cases || Math.abs(r(cases).width - wrap.width) < cell) })(),
          inSight: scrolled ? cols[shown].left >= r(row).left - .5 && cols[shown].right <= r(row).right + .5 : true }
      }, [usePics.pictures, !!phone])
      const first = await lay()
      // (a way chosen in a row scrolled sideways is scrolled to, smoothly: read once its column is in sight and still)
      const settled = () => other.waitForFunction(() => { const row = document.querySelector('#start .tabs'), tab = row.querySelector('input:checked + label'), a = row.getBoundingClientRect(), b = tab.getBoundingClientRect(), x = row.scrollLeft
        return b.left >= a.left - .5 && b.right <= a.right + .5 && new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done(row.scrollLeft === x)))) }, null, { timeout: 5000 }).catch(() => {})
      await other.click('#start label[for="use-pkg"]'); await other.mouse.move(0, 0); await other.waitForTimeout(250); await settled()
      const pressed = await lay()
      await other.focus('#use-pkg'); await other.keyboard.press('ArrowRight'); await other.waitForTimeout(250); await settled()
      const keyed = await lay()
      await context.close()
      const all = [first, pressed, keyed]
      check(first.names === '/audio,/cli,/modules,/repl,/mcp,/app' && first.lines && first.pics === 'audio,cli,modules,repl,mcp,app' && first.drawn && first.signs && all.every(m => m.one && m.edges && m.rows && m.rules && m.whole && m.feet && m.lit && m.quiet && m.seen && m.inSight && m.over <= 0) && [first.chosen, pressed.chosen, keyed.chosen].join() === '0,2,3' && first.scrolled === !!phone,
        `usage across (?start=across) at ${width}: the six ways a row (${first.names}), each its line and its picture (${first.pics}: drawn in, line only, no word, the cyan once at most), ${first.cells} cells wide from the content's left edge${phone ? ', scrolled sideways, the page no wider than the window, the way chosen brought into sight' : ', the last ending on its right edge'}, a rule between two and none before the first, the row on dot rows; the pictures ${first.sizes}, whole cells, their feet on one line; the small signs out of sight; the one chosen in the ink, its lamp, its picture's cyan, the others quieter (/audio, a press on /modules, an arrow to /repl: ${[first.chosen, pressed.chosen, keyed.chosen].join(', ')}); what it shows under the row, across the content`)
    }

// ----
    // the sheet straight under the opening: usage its first part, with no head: the light of the sheet from its very top
    // under the opening's dark, no band, no rule, nothing of the dark on it (the stripe's row out of sight as written)
    const joined = await page.evaluate(() => { const r = e => e.getBoundingClientRect(), c = getComputedStyle, board = document.querySelector('.board'), sheet = document.querySelector('.sheet'), s = document.querySelector('#start'), leaf = (p => { document.body.append(p); const k = c(p).color; p.remove(); return k })(Object.assign(document.createElement('i'), { style: 'color: var(--leaf)' }))
      return { order: [board.nextElementSibling.className, sheet.firstElementChild.id].join(), under: Math.round(r(sheet).top - r(board).bottom), ground: c(sheet).backgroundColor === leaf, head: !!s.querySelector('.head'), divide: s.querySelector('.divide').getClientRects().length } })
    check(joined.order === 'sheet,start' && joined.under === 0 && joined.ground && !joined.head && !joined.divide, `the sheet straight under the opening (${joined.under} px), usage its first part, the sheet's light from its top, no band nor stripe over it`)

// ----
    // (on a phone start's six ways are a row of tabs, their names side by side, wider than the phone: the row scrolled
    // sideways from the sheet's left edge to its right (a phone's window's), no scrollbar, the page no wider; under the row the line on
    // the one chosen, on the content's edges however far the row is scrolled, then what it shows alone, as wide as
    // the page: a line of code longer than the page scrolls in its panel, and no word of start but a name in the row
    // is cut at the window's right edge. Another tab pressed: its line and what it shows in their place; the last
    // pressed, the row scrolled to its end, the name whole in sight; the arrow from it, the first, the row back. A
    // name's box stands its slash's bearing, a tenth of its size, left of the edge its ink stands on)
    {
      const { page: other, context } = await open('/', { width: 390, height: 844 })
      const laid = () => other.$eval('#start', s => { const de = document.documentElement, edge = de.clientWidth, r = e => e.getBoundingClientRect(), seen = e => !!e.getClientRects().length, tabs = s.querySelector('.tabs'), names = [...tabs.querySelectorAll('h3')], demos = r(s.querySelector('.demos')), on = names.find(h => getComputedStyle(h, '::after').scale === '1')
        return { cut: [...s.querySelectorAll('.demo, .say, .cases p, pre, .tabs p')].filter(e => seen(e) && r(e).right > edge + .5).map(e => e.className || e.tagName.toLowerCase()), scrolls: [...s.querySelectorAll('pre.first')].some(p => seen(p) && p.scrollWidth > p.clientWidth),
          row: new Set(names.map(h => Math.round(r(h).top))).size === 1 && names.every((h, i) => !i || r(h).left >= r(names[i - 1]).right), slid: [tabs.scrollWidth > tabs.clientWidth, Math.round(r(tabs).left - r(s.closest('.sheet')).left), Math.round(r(s.closest('.sheet')).right - r(tabs).right), getComputedStyle(tabs).scrollbarWidth, Math.max(0, de.scrollWidth - de.clientWidth)].join(), at: tabs.scrollLeft, whole: !!on && r(on).left >= demos.left - parseFloat(getComputedStyle(on).fontSize) * .1 - 1 && r(on).right <= demos.right + 1,
          tall: Math.round(Math.min(...names.map(h => r(h).height))), signs: [...s.querySelectorAll('.with')].some(w => w.getClientRects().length), lit: names.map(h => +(getComputedStyle(h, '::after').scale === '1')).join(''), lines: [...tabs.querySelectorAll('p')].map(p => +seen(p)).join(''), under: [...tabs.querySelectorAll('p')].filter(seen).every(p => r(p).top >= Math.max(...names.map(h => r(h).bottom)) - 1 && r(p).bottom <= demos.top + 1 && Math.abs(r(p).left - demos.left) < 1 && Math.abs(r(p).right - demos.right) < 1), shown: [...s.querySelectorAll('.demo')].map(d => +seen(d)).join('') } })
      const first = await laid()
      await other.locator('#start label[for="use-sh"] h3').click(), await other.waitForTimeout(300)
      const next = await laid()
      await other.locator('#start label[for="use-app"] h3').click(), await other.waitForTimeout(600)
      const last = await laid()
      await other.locator('#use-app').focus(), await other.keyboard.press('ArrowRight'), await other.waitForTimeout(600)
      const back = await laid()
      await context.close()
      check(first.row && !first.signs && first.tall >= 44 && first.lit === '100000' && first.lines === '100000' && first.under && first.shown === '100000' && next.lit === '010000' && next.lines === '010000' && next.shown === '010000', `on a phone start's ways a row of tabs, no sign of theirs in it, ${first.tall} px tall to the finger, the one chosen lit, its line under the row on the content's edges and what it shows alone (${first.shown}); another pressed, its own in their place (${next.shown})`)
      check(first.slid === 'true,0,0,none,0' && first.at === 0 && last.at > 0 && last.whole && last.under && last.lit === '000001' && last.shown === '000001' && back.at === 0 && back.whole && back.lit === '100000', `on a phone the six names a row scrolled sideways from the sheet's left edge to its right, the window's on a phone (${first.slid}), no scrollbar, the page no wider; the last pressed, the row scrolled ${last.at} px, its name whole in sight, its line still on the content's edges; the arrow from it, the first, the row back at its start`)
      check(!first.cut.length && !next.cut.length && !last.cut.length && first.scrolls, `on a phone no word of start but the row's names past the window's right edge${first.cut.length ? `: ${first.cut.join(', ')}` : ''}; its long line of code scrolls in its panel`)
    }
    // (the same on a phone with the part's own form, no head: the row of names first in the part, scrolled from the sheet's
    // edge; the command over the library's import, whole in its panel; the page no wider; the last name pressed, whole
    // in sight, its way shown)
    {
      const { page: other, context } = await open('/', { width: 390, height: 844 })
      const bare = await other.$eval('#start', s => { const r = e => e.getBoundingClientRect(), de = document.documentElement, tabs = s.querySelector('.tabs'), cmd = s.querySelector('.demo[data-use="js"] > .install'); return [tabs.scrollWidth > tabs.clientWidth, Math.round(r(tabs).left - r(s.closest('.sheet')).left), !!cmd.getClientRects().length && cmd.scrollWidth <= cmd.clientWidth, Math.max(0, de.scrollWidth - de.clientWidth), Math.round(r(tabs.querySelector('h3')).top - r(s.closest('.sheet')).top)].join() })
      await other.locator('#start label[for="use-app"] h3').click(), await other.waitForTimeout(600)
      const last = await other.$eval('#start', s => { const r = e => e.getBoundingClientRect(), h = s.querySelector('label[for="use-app"] h3'), d = r(s.querySelector('.demos')); return r(h).right <= d.right + 1 && r(h).left >= d.left - 1 && s.querySelector('.demo[data-use="app"]').checkVisibility() })
      await context.close()
      check(/^true,0,true,0,\d+$/.test(bare) && last, `on a phone with no head, the row of names first in the part, scrolled, from the sheet's edge, the first name ${bare.split(',')[4]} px under the opening; the command whole in its panel; the page no wider; the last name pressed, whole in sight, its way shown`)
    }

// ----
    // the bands of pulses of the foot's closing banner (usage's stripe form) standing, heavy at the left, light at the
    // right, the same a moment later
    await page.goto(base + '/?start=stripe')
    await page.waitForFunction(() => [...document.styleSheets].some(s => s.href?.endsWith('/home/variants/start-stripe.css') && s.cssRules.length), null, { timeout: 10000 }).catch(() => {})
    const pulses = () => page.$$eval('.foot .closing .bars .stripe:first-child i', is => is.map(i => i.getBoundingClientRect().width))
    const held = [await pulses(), await page.waitForTimeout(400).then(pulses)]
    check(held[0].length === 48 && held[0][0] > held[0].at(-1) * 4 && held[0].every((w, i) => w === held[1][i]), `the foot banner's bands stand, heavy at the left (${held[0][0]?.toFixed(1)} px), light at the right (${held[0].at(-1)?.toFixed(1)})`)

// ----
      // usage's stripe at a phone's width: its row of pulses the sheet's width at the part's top, the page no wider
      await page.goto(`${base}/?start=stripe`)
      await page.waitForFunction(() => [...document.styleSheets].some(s => s.href?.endsWith('/home/variants/start-stripe.css') && s.cssRules.length) && document.querySelector('#start .divide').children.length, null, { timeout: 10000 }).catch(() => {})
      const stripe = await page.$eval('#start .divide', d => { const r = d.getBoundingClientRect(), sheet = d.closest('.sheet').getBoundingClientRect(), de = document.documentElement; return [r.left - sheet.left, sheet.right - r.right, r.top - sheet.top, Math.max(0, de.scrollWidth - de.clientWidth)].map(Math.round).join() })
      check(stripe === '0,0,0,0', `usage's stripe at a phone's width: its row of pulses the sheet's width at its top (${stripe}), the page no wider`)

// ----
      // (usage's stripe asked for: its row of pulses from the sheet's left edge to its right at the part's top; the page
      // no wider)
      await page.goto(`${base}/?start=stripe`)
      await page.waitForFunction(() => [...document.styleSheets].some(s => s.href?.endsWith('/home/variants/start-stripe.css') && s.cssRules.length) && document.querySelector('#start .divide').children.length, null, { timeout: 10000 }).catch(() => {})
      const stripe = await page.$eval('#start .divide', d => { const r = d.getBoundingClientRect(), sheet = d.closest('.sheet').getBoundingClientRect(), de = document.documentElement; return [sheet.left, sheet.right, r.left - sheet.left, sheet.right - r.right, r.top - sheet.top, Math.max(0, de.scrollWidth - de.clientWidth)].map(Math.round) })
      check(near(stripe[0], at.sheet[0]) && near(stripe[1], at.sheet[1]) && stripe.slice(2).join() === '0,0,0,0', `usage's stripe: the sheet where it was (${stripe[0]} to ${stripe[1]} px); its row of pulses as wide as the sheet at its top (${stripe.slice(2, 5)} px off); the page no wider (${stripe[5]})`)

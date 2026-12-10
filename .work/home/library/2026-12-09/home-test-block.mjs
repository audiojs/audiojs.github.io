// The checks scripts/home-test.mjs had of the cases said three ways by one switch, read at /?show=library, till 9 Dec 2026
    // (the cases are kept in the page, not shown: the library's own page has them, /lib/, since 4 Dec; what the
    // library's row unfolded from 30 Nov to 5 Dec. Read here with their block shown, ?show=library, beside the
    // opening's editor, which they must leave as it is)
    await plain.goto(base + '/?show=library'); await plain.waitForFunction(() => document.querySelector('.blocks') && document.querySelector('#uses')?.checkVisibility(), null, { timeout: 10000 }).catch(() => {})
    { const read = () => plain.evaluate(() => { const u = document.querySelector('#uses'), r = e => e.getBoundingClientRect(), text = e => e?.textContent.trim().replace(/\s+/g, ' ') ?? '', seen = [...u.querySelectorAll('.scene')].filter(sc => sc.checkVisibility())
        const pane = seen.flatMap(sc => [...sc.querySelectorAll('.how > *')].filter(e => e.checkVisibility())), bare = e => { const k = getComputedStyle(e); return k.backgroundColor === 'rgba(0, 0, 0, 0)' && k.outlineStyle === 'none' && parseFloat(k.borderTopWidth) === 0 && k.boxShadow === 'none' }
        const named = sc => document.getElementById(sc.getAttribute('aria-labelledby')), what = () => seen[0].querySelector(':scope > .say')
        return { head: !!u.querySelector('.head, .pager, a.all, audio-app') || !u.querySelector('h2.vh'), cases: [...u.querySelectorAll('.cases > label')].map(text), scenes: [...u.querySelectorAll('.scene')].map(sc => text(named(sc))), seen: seen.map(sc => text(named(sc))).join('|'), half: seen.map(sc => [Math.round(r(what()).left - r(u.querySelector('.cases')).left), Math.round(r(sc.querySelector('.how')).left - r(u.querySelector('.cases')).left), r(sc.querySelector('.how')).top >= r(what()).bottom].join()).join(), tabs: [...u.querySelectorAll('.lang label')].map(l => `${text(l)}${l.querySelector('svg use')?.getAttribute('href') ?? ''}`).join(), chosen: text(u.querySelector('.lang input:checked + label')),
          pane: pane.map(e => `${e.localName}.${e.className}`).join(), first: pane.map(e => (e.code ?? e.value ?? e.textContent).split('\n')[0]).join(), code: [...u.querySelectorAll('audio-code')].map(e => [e.hasAttribute('data-drawn'), e.hasAttribute('data-live'), !!e.querySelector(':scope > pre')].join()).join(' '), loaded: performance.getEntriesByType('resource').filter(e => /codemirror/.test(e.name)).length, plain: pane.every(bare) && bare(u.querySelector('.lang')) && seen.every(sc => getComputedStyle(sc.querySelector('.how')).backgroundColor === 'rgba(0, 0, 0, 0)' && getComputedStyle(sc.querySelector('.how')).boxShadow === 'none'), names: Math.round(r(u.querySelector('.cases')).top + scrollY), told: [...u.querySelectorAll('.scene')].map(w => `${w.dataset.case} ${w.querySelectorAll(':scope > .say').length} ${text(w.querySelector('.say')).length > 40 && text(w.querySelector('.say')).length < 150}`).join(), likes: u.querySelectorAll('.like, .heard').length } })
      // (a case by its name; the way it is said by the part's own labels)
      const flip = async q => { await plain.locator(q).click(); await plain.waitForTimeout(250) }
      const mode = async id => { await plain.locator(`#uses .lang label[for="lang-${{ js: 'js', sh: 'sh', mcp: 'ai' }[id]}"]`).click(); await plain.waitForTimeout(300) }
      const rest = await read(), stood = []
      for (const way of ['js', 'sh', 'mcp']) { await mode(way); for (const c of ['decode', 'analyze', 'edit', 'play', 'process', 'master', 'enhance', 'deslop', 'encode', 'mix', 'split', 'separate', 'stream', 'check', 'batch']) { await flip(`#uses .cases > label[for="case-${c}"]`); stood.push((await read()).names) } }
      await flip('#uses .cases > label[for="case-master"]')
      const agent = await read()
      await mode('sh')
      const term = await read()
      await mode('js')
      const third = await read()
      const [left, right, beside] = rest.half.split(',')
      check(!rest.head && rest.cases.length === 15 && rest.cases.join('|') === 'Decode|Analyze|Edit|Play|Process|Master|Enhance|Deslop|Encode|Mix|Split|Separate|Stream|Check|Batch' && rest.told === rest.scenes.map((_, i) => `${['decode', 'analyze', 'edit', 'play', 'process', 'master', 'enhance', 'deslop', 'encode', 'mix', 'split', 'separate', 'stream', 'check', 'batch'][i]} 1 true`).join() && !rest.likes && rest.cases.join() === rest.scenes.join() && rest.seen === rest.cases[0] && beside === 'true' && +right > 400 && +right === +left && rest.tabs === 'JavaScript#p-js,Terminal#p-cli,Agents#p-agent' && rest.chosen === 'JavaScript' && rest.pane === 'audio-code.js' && rest.first === "import audio from 'audio'" && rest.code === Array(15).fill('true,false,true').join(' ') && rest.loaded === 0 && rest.plain, `the library's cases, what its row unfolds, no head, no pager: ${rest.cases.length} (${rest.cases.join(', ')}), each named in the list, its code's group named by that name; the first in sight, what it does beside its name, a column on (${left} px from the names' left edge), and its code ${right} px from it, plain on the page's ground, no panel and no outline; the three ways it is said the part's own radios (${rest.tabs}), chosen by the row's tabs; the script the editor's own code block alone, audio's <audio-code>, drawn with no CodeMirror asked for till it is reached for, its <pre> kept for where no script runs`)
      // (the page's elements, audio's <audio-clip> and the rest, are a way of the editor's, its part's: the line that loads them once, and each element's own lines; no fourth way among the cases')
      const within = await plain.evaluate(() => { const way = document.querySelector('#editor .scene[data-way="elements"]'), load = way.querySelector('.how > pre.load').textContent, own = [...way.querySelectorAll('.how > pre.el')].map(x => x.textContent)
        return !document.querySelector('#uses pre.html, #uses #lang-html') && [...document.querySelectorAll('#uses pre.sh')].every(x => !/ compare /.test(x.textContent) && x.textContent.split('\n').length <= 12) && /^<script type="module"\n  src="https:\/\/audio\.js\.org\/audio\/elements\/index\.js"><\/script>$/.test(load.trim()) && own.length === 11 && own.every(x => /^<audio-(clip|code)[\s>]/.test(x) && !/<script/.test(x) || /^<script type="module"\n  src="https:\/\/audio\.js\.org\/audio\/app\/embed\.js"><\/script>\n\n<audio-app /.test(x)) })
      check(third.seen === rest.cases[5] && term.pane === 'pre.sh' && term.first === '$ npx audio c64-adventure-theme.mp3 plan master battle-loop.mp3' && agent.pane === 'pre.ai' && agent.first === '$ npx add-mcp "npx -y audio --mcp"' && agent.seen === third.seen && within && new Set(stood).size === 1, `a case's name pressed, that case (${third.seen}); as a terminal's lines (${term.first}) and as a request to an agent; no terminal's lines longer than twelve, the overview of a sound's, none comparing ("cli section need not have compare _that_ long! In fact compare can be a feature in the docs"); the page's elements are the editor's part's, each its own lines under the one line that loads them all, none among the cases; the names standing still whatever case and way is in sight, over the code's own changing height (${stood[0]} px down the page throughout)`)
      // The script's words in the page's three inks (the owner, 21 Nov: "why did syntax highlight disappear? It must be
      // there"); the code's rule its own left edge, as tall as it (1 Dec); the script a sound's no more, the page
      // runs no engine of its own
      await flip('#uses .cases > label[for="case-edit"]')
      const made = await plain.evaluate(async () => { const u = document.querySelector('#uses .scenes'), r = e => e.getBoundingClientRect(), text = e => e?.textContent.trim().replace(/\s+/g, ' ') ?? ''
        const ink = v => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); u.append(i); const k = getComputedStyle(i).color; i.remove(); return k }
        // (nothing ruled down the code's side)
        const scene = u.querySelector('.scene[data-case="edit"]'), how = scene.querySelector('.how'), rule = getComputedStyle(how)
        const word = (k, t) => { const e = [...u.querySelectorAll(`[data-case="edit"] audio-code [data-static] .syntax-${k}`)].find(e => e.textContent === t); return e && getComputedStyle(e).color }
        const hero = document.getElementById('sound'), codes = [...u.querySelectorAll('.scene audio-code')]
        await Promise.all(['audio-app', 'audio-code'].map(n => customElements.whenDefined(n)))
        // (the editor's sound in: its length said to the page)
        for (const end = performance.now() + 60000; !(hero.duration && !hero.working && hero.saves.join() === 'episode.mp3') && performance.now() < end;) await new Promise(r => setTimeout(r, 100))
        return { rule: [rule.borderLeftWidth, Math.round(r(how).height - r([...how.children].find(e => e.checkVisibility())).height)].join(),
          inks: [word('call', 'trim') === ink('var(--leaf-hot)'), word('alias', 'audio') === ink('var(--leaf-hot)'), word('import', 'import') === ink('var(--on-leaf)'), word('string', '/samples/sacred/song-celestial-12.mp3') === ink('var(--on-leaf)'), word('paren', '()') === ink('var(--on-leaf-3)'), word('call-dot', '.') === ink('var(--on-leaf-3)')].join(),
          scripts: codes.map(c => c.value), opened: codes.map(c => [...c.value.matchAll(/audio\('([^']+)'\)/g)].map(m => m[1])), named: codes.every(e => !e.hasAttribute('for')) && !u.querySelector('audio-sound, audio-play, audio-time, audio-save, audio-open, .deck'),
          hero: { written: hero.querySelector('pre')?.textContent.trim(), code: hero.code.trim(), opens: hero.opens.join(), saves: hero.saves.join(), duration: hero.duration, error: hero.error },
          asked: performance.getEntriesByType('resource').filter(e => /\/repl\/(engine|dist\/worker)\.js|\/samples\/.*\.mp3/.test(e.name)).length } })
      const listed = JSON.parse(readFileSync(new URL('../samples/index.json', import.meta.url), 'utf8')).map(x => `/samples/${x.file}`)
      check(made.rule === '0px,0' && made.inks === 'true,true,true,true,true,true', `nothing ruled down the code's side, its pane the code's height and no more (${made.rule}); the script's words in the page's three inks: what is called in the cyan, what parts them in the third ink, the rest the page's (${made.inks})`)
      // The cases their own (the owner, 24 Nov: "version 1 of hero works the best - it is essentially preview of library
      // menu item. But it must be unlinked from the hero - there might be some button maybe opening the example in
      // repl"; one sound with the opening's editor from 21 Nov till then): the editor opens on a script of its own, the
      // first case's as the page writes it in both; each case's script opens a recording of samples/ by its address,
      // credited under the case's words; its code names no sound and nothing plays under it: the page runs no engine
      // of its own. A case chosen, or its code changed, leaves the editor as it was. At the ways' right end the way
      // to the editor with the case in sight as it stands, in a tab of its own
      check(made.scripts.length === 15 && made.hero.code === made.hero.written && !made.scripts.includes(made.hero.code) && /\.trim\(\)\s*\.normalize\('podcast'\)\s*\.save\('episode\.mp3'\)$/.test(made.hero.code) && made.hero.opens === '/samples/sacred/song-celestial-12.mp3' && made.hero.saves === 'episode.mp3' && made.hero.duration > 15 && made.hero.duration < 20 && !made.hero.error, `the opening's editor opens on a script of its own, no case's, a cheap one (the owner, 22 Nov: "maybe we can start with some other cheaper example? Like trim, normalize"): the recording trimmed and normalized (${made.hero.opens}, ${made.hero.duration.toFixed(2)} s of its 20; ${made.hero.error || 'no error'})`)
      check(made.opened.every(files => files.every(f => listed.includes(f))) && made.opened.filter(files => files.length).length === 13 && made.named && made.asked === 0, `each case's script opens a recording of samples/ by its address (${made.opened.map(f => f.map(x => x.split('/').pop()).join(' + ')).join('; ')}); its code names no sound, and nothing plays under it; the page asks for no engine and no recording of its own`)
      const hero = plain.locator('#sound'), heard = () => hero.evaluate(e => ({ code: e.code, duration: e.duration, working: e.working, playing: e.playing, time: e.time, saves: e.saves.join(), error: e.error }))
      const till = async (ok, ms = 60000) => { for (const end = Date.now() + ms; ;) { const now = await heard(); if (ok(now) || Date.now() > end) return now; await plain.waitForTimeout(100) } }
      // (the script the way's address carries: deflated, base64url, as the editor's own links carry one)
      const carried = async () => { const href = await plain.evaluate(() => [...document.querySelectorAll('#uses .scene')].find(s => s.checkVisibility()).querySelector(':scope > .open').getAttribute('href')); return href.startsWith('/audio/app/#code=') ? inflateRawSync(Buffer.from(href.split('#code=')[1], 'base64url')).toString() : href }
      const carries = async want => { for (const end = Date.now() + 5000; ;) { const now = await carried(); if (now === want || Date.now() > end) return now; await plain.waitForTimeout(50) } }
      // (read at rest: the pointer, left where a chevron was pressed, may lie over the way once the case under it has changed its height)
      await plain.mouse.move(0, 0); await plain.waitForTimeout(200)
      await flip('#uses .cases > label[for="case-deslop"]')
      const way = await plain.evaluate(() => { const sc = [...document.querySelectorAll('#uses .scene')].find(s => s.checkVisibility()), a = sc.querySelector(':scope > .open'), how = sc.querySelector('.how'), r = e => e.getBoundingClientRect()
        return { says: a.textContent.trim(), tab: a.target, rel: a.rel, sign: a.querySelector('svg use')?.getAttribute('href'), under: r(a).top >= r(how).bottom && Math.abs(r(a).right - r(sc).right) < 1, each: document.querySelectorAll('#uses .scene > .open').length, told: document.querySelectorAll('#uses .cases .open').length, framed: getComputedStyle(a).borderTopWidth } })
      const lastly = await carries(made.scripts[7])
      await flip('#uses .cases > label[for="case-process"]')
      const keyed = await carries(made.scripts[4])
      const code = plain.locator('#uses [data-case="process"] audio-code'), mine = made.scripts[4].replace('.pitch(-3)', '.pitch(-3)\n  .fade(1)')
      await code.evaluate((c, text) => { c.value = text; c.dispatchEvent(new Event('input', { bubbles: true })) }, mine)
      const typed = await carries(mine)
      await plain.waitForTimeout(600)
      const still = await heard()
      const [tab] = await Promise.all([plain.context().waitForEvent('page'), plain.locator('#uses .scene[data-case="process"] > .open').click()])
      await tab.waitForFunction(() => /fade/.test(document.querySelector('.cm-content')?.textContent ?? ''), null, { timeout: 30000 }).catch(() => {})
      const there = await tab.evaluate(() => ({ at: location.pathname, code: [...document.querySelectorAll('.cm-content .cm-line')].map(l => l.textContent.trim()).filter(Boolean).join(' ') }))
      await tab.close()
      check(way.says === 'Open in editor' && way.tab === '_blank' && way.rel === 'noopener' && way.sign === '#i-out' && way.under && way.each === 13 && !way.told && way.framed === '0px', `under a case's code, in its right corner, the way to the editor with it (${way.says}), a quiet line, no outline, a tab of its own, each case its own ("I think it can be just in the corner at bottom-right of the code maybe?"; a button's outline under the description till 4 Dec)`)
      check(lastly === made.scripts[7] && keyed === made.scripts[4] && typed === mine && still.code.trim() === made.hero.code && !still.error, `its address carries the case in sight as it stands, the generated track's, then the one chosen, then that one with a call typed in; the opening's editor meanwhile as it was, its own script ("it must be unlinked from the hero")`)
      check(/^\/audio\/app\/$/.test(there.at) && there.code === mine.split('\n').map(l => l.trim()).filter(Boolean).join(' '), `the way taken: the editor, on that script (${there.at}: ${there.code})`)
      // a case's script runs in the editor as written: the generated track's, its plan read and then landed, given to the opening's
      // editor by the test (the element says the script it was given at once, its sound's length and what it saves
      // once the frame has them)
      await hero.evaluate((e, text) => { e.code = text }, made.scripts[7])
      const slop = await till(now => /two-planets/.test(now.code) && /deslop\(\)/.test(now.code) && now.saves === 'remaster.wav' && Math.abs(now.duration - 15.96) < .05 && !now.working)
      check(/two-planets/.test(slop.code) && Math.abs(slop.duration - 15.96) < .05 && slop.saves === 'remaster.wav' && !slop.error, `the deslop case's script, a generated track's plan read and landed, runs in the editor as written (${slop.duration.toFixed(2)} s, to save as ${slop.saves}; ${slop.error || 'no error'})`)
}

// and of the library's page's tabs, read at /lib/#use-pkg
      // The library's page: a tab /plugins where /modules stood, its examples' lines a card holds, its ways on pages
      // that are there
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), p = await ctx.newPage()
      await p.goto(base + '/lib/#use-pkg', { waitUntil: 'load' }); await p.waitForFunction(() => document.querySelector('#use-pkg')?.checked && document.fonts.status === 'loaded', null, { timeout: 10000 }).catch(() => {})
      // (the tab chosen takes its ground over a moment: read once it has)
      await p.waitForTimeout(400)
      const tab = await p.evaluate(() => { const text = e => e?.textContent.trim().replace(/\s+/g, ' ') ?? '', pane = document.querySelector('#start .demo[data-use="pkg"]')
        const ink = v => { const i = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c }
        // (the tabs' band the blue, the tab chosen the sheet's light, no rule along the band's top)
        const band = getComputedStyle(document.querySelector('#start .uses'), '::before').backgroundColor === ink('var(--pane)') && getComputedStyle(document.querySelector('#start .uses'), '::after').content === 'none' && getComputedStyle(document.querySelector('label[for="use-pkg"]'), '::after').backgroundColor === getComputedStyle(document.querySelector('.sheet')).backgroundColor && getComputedStyle(document.querySelector('label[for="use-js"]'), '::after').backgroundColor === ink('var(--pane)')
        return { band, tabs: [...document.querySelectorAll('#start label[for^="use-"] h3')].map(text).join(), chosen: document.querySelector('#use-pkg').checked && pane.checkVisibility(), parts: [...pane.querySelectorAll('.words h4')].map(text).join(), longest: Math.max(...[...pane.querySelectorAll('.cases pre')].flatMap(c => c.textContent.split('\n').map(l => l.length))), first: text(pane.querySelector('.first')), ways: [...pane.querySelectorAll('.refs a')].map(a => a.getAttribute('href')), marks: [...document.querySelectorAll('label[for="use-pkg"] .mark')].map(m => m.getAttribute('aria-label')).join('; ') } })
      const there = await Promise.all(tab.ways.filter(h => h.startsWith('/')).map(async h => (await fetch(base + h)).ok))
      check(tab.tabs === '/api,/cli,/plugins,/mcp,/sdk' && tab.band && tab.chosen && tab.parts === 'Use,How it works,Examples,Links' && tab.longest <= 38 && /compressor\(-30, 8\)/.test(tab.first) && tab.ways.join() === '/package/?plugins,https://github.com/audiojs/audio/blob/HEAD/docs/plugins.md,/package/plugin/,/package/' && there.every(Boolean),
        `the library's page: its tabs' band the blue, the one chosen the sheet's light, no rule over them ("worth making that line blue background, active one - white. No need for top divider"); five tabs (${tab.tabs}), /plugins where /modules stood, chosen by its address; its least use a registry processor called by its name, its examples' lines ${tab.longest} letters at the most, its ways on to the plugins among the packages, to writing one, to the contract's dossier and to every package; its marks: ${tab.marks}`)

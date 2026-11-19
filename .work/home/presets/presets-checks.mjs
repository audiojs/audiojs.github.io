// The presets' checks, as they stood in scripts/home-test.mjs on 17 Nov 2026, each where it stood (in order)

      // the presets under the playground: a rule over them, as wide as the content and no wider, parting
      // them from the playground's bar, 1 px and white at least as strong as the squared paper's labelled lines over it
      // (the playground's grid ink, its --color-screen-grid, at the paper's twice: audio's repl/view/render.js); no line
      // between two cells; one form, no key
      await page.waitForFunction(() => document.querySelector('audio-repl iframe')?.contentDocument?.querySelector('.chain-add'), null, { timeout: 30000 }).catch(() => {})
      { const ruled = await page.$eval('#recipes', e => { const r = x => x.getBoundingClientRect(), over = getComputedStyle(e, '::before'), wrap = document.querySelector('.hero .wrap'), c = getComputedStyle(wrap), edges = [r(wrap).left + parseFloat(c.paddingLeft), r(wrap).right - parseFloat(c.paddingRight)]
        const rgba = s => { const n = (s.match(/[\d.]+/g) ?? []).map(Number); return /^color\(srgb/.test(s) ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1] : [n[0], n[1], n[2], n[3] ?? 1] }, d = document.querySelector('audio-repl iframe')?.contentDocument
        return { cells: [...e.querySelectorAll('.preset')].map(k => +(getComputedStyle(k).boxShadow.includes('inset') || getComputedStyle(k).borderTopWidth !== '0px')).join(''), over: over.borderTopWidth, across: [Math.round(r(e).left + parseFloat(over.left) - edges[0]), Math.round(edges[1] - (r(e).right - parseFloat(over.right)))].join(), top: parseFloat(over.top), key: 'variants' in e.dataset || !!e.querySelector('.pick'),
          ink: rgba(over.borderTopColor), grid: d ? rgba(getComputedStyle(d.documentElement).getPropertyValue('--color-screen-grid').trim()) : null } })
        const strong = ruled.grid && ruled.ink.slice(0, 3).every(v => v >= 254.5) && ruled.ink[3] >= 2 * ruled.grid[3] - .001
        check(/^0+$/.test(ruled.cells) && ruled.over === '1px' && ruled.across === '0,0' && ruled.top === 0 && !ruled.key && strong, `the presets: a rule over

// ----

    // the presets, in the opening under the playground, one row (the strip of drawn cards and the two lists that stood
    // there are gone): five across the content, the first on its left edge, the last ending on its right, each a
    // button: its icon (home/pictures/recipes.js, the set the row names, written in by the build: as the set draws it,
    // line only, no two alike, no word in any), what it does and, quieter, its sound by the catalogue's name; its value
    // the sound's file, its edits the editor's own calls (pressed below, with the playground). The one whose sound is
    // open, the opening one, marked: a lamp in the cyan after its name. Nothing scrolled sideways, nothing faded; in the
    // opening's first screen. The keys reach each in order, a ring round each; pointed at, its icon and name in the cyan
    {
      const PRESETS = [['podcast loudness', 'speech/gettysburg-address.mp3', "normalize('podcast')", 'voice'], ['clean the birdsong', 'animals/dawn-chorus.mp3', 'highpass(200)|omlsa', 'noise'], ['master for streaming', 'music/classical/nocturne-in-e-flat.mp3', "auto('music')", 'meter'], ['restore a cylinder', 'historic/florence-nightingale.mp3', 'deepfilter(10, { floor: 0 })', 'cylinder'], ['take the hiss off', 'medical/heartbeat.mp3', 'lowpass(300)', 'lowpass']]
      const catalogue = JSON.parse(readFileSync(new URL('../samples/index.json', import.meta.url), 'utf8')), titled = f => catalogue.find(c => c.file === f)?.name
      const { default: iconed } = await import('../home/pictures/recipes.js'), parts = svg => (svg.match(/<[a-z]/g) ?? []).length
      const ink = v => page.evaluate(v => { const p = Object.assign(document.createElement('i'), { style: `color: ${v}` }); document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c }, v)
      const [hot, bright, softer] = [await ink('var(--hot)'), await ink('var(--on-dark)'), await ink('var(--on-dark-3)')]
      await page.evaluate(() => scrollTo(0, 0))
      const row = await page.$eval('#recipes', e => { const r = x => x.getBoundingClientRect(), c = getComputedStyle, cs = c(e), hero = e.closest('.hero'), presets = [...e.querySelectorAll('button.preset')]
        const edges = [r(e).left + parseFloat(cs.paddingLeft), r(e).right - parseFloat(cs.paddingRight)]
        return { in: !!hero && !!e.previousElementSibling?.matches('figure.scope') && !document.querySelector(':is(.try, [data-pics="edit"]):not(svg *), link[href*="edits.css"]') && !e.querySelector('h2, a, .samples, .edits'), set: e.dataset.pics, named: e.getAttribute('aria-label'),
          presets: presets.map(b => { const pic = b.querySelector(':scope > svg.icon'); return { name: b.querySelector('.name').textContent, sound: b.querySelector('.line').textContent, file: b.value, edits: b.dataset.edits, pressed: b.ariaPressed, key: pic?.dataset.pic, view: pic?.getAttribute('viewBox'), parts: pic?.querySelectorAll('*').length, worded: pic?.querySelectorAll('text, tspan, foreignObject, image').length, size: Math.round(r(pic).width), inks: [c(pic).color, c(b.querySelector('.name')).color, c(b.querySelector('.line')).color].join('|'), lamp: c(b.querySelector('.name'), '::after').backgroundColor, cursor: c(b).cursor } }),
          rows: new Set(presets.map(b => Math.round(r(b.querySelector('.name')).top))).size, first: Math.abs(r(presets[0].querySelector('.icon')).left - edges[0]), last: Math.abs(r(presets.at(-1).closest('li')).right - edges[1]),
          past: [e].filter(x => /auto|scroll/.test(c(x).overflowX)).length + Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth), masked: c(e).maskImage !== 'none' || c(e).webkitMaskImage !== 'none',
          under: r(e).top >= r(document.querySelector('audio-repl')).bottom && r(e).bottom <= r(hero).bottom && r(hero).bottom <= innerHeight + .5 } })
      const off = row.presets.flatMap((k, i) => { const [name, file, edits, key] = PRESETS[i] ?? []; return k.name !== name || k.file !== file || k.edits !== edits || k.sound !== titled(file) || k.key !== key || k.view !== iconed.pictures[key]?.viewBox || k.parts !== parts(iconed.pictures[key].svg) || k.worded || k.size !== 24 ? [k.name] : [] })
      check(row.in && row.set === iconed.name && row.named === 'Presets' && row.presets.length === PRESETS.length && !off.length && Object.keys(iconed.pictures).sort().join() === PRESETS.map(p => p[3]).sort().join() && new Set(Object.values(iconed.pictures).map(p => p.svg)).size === PRESETS.length && row.presets.map(k => k.pressed).join() === 'true,false,false,false,false' && row.presets[0].lamp === hot && row.presets.slice(1).every(k => k.lamp === 'rgba(0, 0, 0, 0)'), `in the opening under the playground one row of presets, no heading, no link: ${row.presets.map(k => `${k.name} (${k.sound}: ${k.edits})`).join('; ')}; each its icon as home/pictures/recipes.js draws it, no word in one; the opening sound's marked, a lamp in the cyan after its name${off.length ? `; not ${off.join(', ')}` : ''}`)
      check(row.rows === 1 && row.first < 1 && row.last < 1 && row.presets.every(k => k.inks === `${softer}|${bright}|${softer}` && k.cursor === 'pointer') && !row.past && !row.masked && row.under, `five across in one row, the first icon on the content's left edge (${row.first.toFixed(1)} px off), the last ending on its right (${row.last.toFixed(1)}); the names a label's, the sounds small and soft, the icons the softest ink; nothing scrolled sideways (${row.past}), nothing faded; in the opening's first screen`)
      const at = () => page.evaluate(() => { const a = document.activeElement, items = [...document.querySelectorAll('#recipes .preset')], c = getComputedStyle; return [items.indexOf(a), a.matches(':focus-visible') && c(a).outlineStyle === 'solid'] })
      await page.locator('#recipes .preset').first().focus(), await page.keyboard.press('Tab'), await page.keyboard.press('Shift+Tab'), await page.waitForTimeout(200)
      const stops = [await at()]
      for (let k = 1; k < PRESETS.length; k++) { await page.keyboard.press('Tab'); await page.waitForTimeout(120); stops.push(await at()) }
      await page.evaluate(() => document.activeElement.blur())
      await page.locator('#recipes .preset').nth(1).hover(), await page.waitForTimeout(250)
      const pointed = await page.locator('#recipes .preset').nth(1).evaluate(k => { const c = getComputedStyle; return [c(k.querySelector('.icon')).color, c(k.querySelector('.name')).color].join('|') })
      await page.mouse.move(0, 0)
      check(stops.map(s => s[0]).join() === PRESETS.map((_, i) => i).join() && stops.every(s => s[1]) && pointed === `${hot}|${hot}`, `the keys reach each preset in order (${stops.map(s => s[0] + 1).join(', ')}), a ring round each; pointed at, its icon and its name in the cyan`)
    }

// ----

      // (last, so the checks before it find the playground as they were written for: its edits leave the page heavier)
      // each preset pressed, its sound opens in the playground (the element's open()), the preset marked, the
      // playground's line on the sound its own credit (the catalogue's about), and its edits are made on it, the
      // editor's own calls, in order, each one its list holds; what each says comes true as measured in Node (the
      // length, the loudness); the editor in sight. A press is 1 + its edits' steps of the history: Undo takes the edits
      // back one by one, the sound as it was, then the sound before. Another sound (one of the catalogue's no preset
      // opens): none marked. The opening sound at the end, as written
      {
        const kinds = await page.evaluate(() => document.querySelector('audio-repl').edits()), listed = kinds.flatMap(k => k.edits.map(e => e.call.match(/^[\w-]+/)[0]))
        const catalogue = JSON.parse(readFileSync(new URL('../samples/index.json', import.meta.url), 'utf8')), about = f => catalogue.find(c => c.file === f)?.about
        const lufs = s => parseFloat(s.level.replace('−', '-'))
        const SAYS = { 'podcast loudness': s => s.length === '0:15.000' && Math.abs(lufs(s) + 16) <= .2, 'clean the birdsong': s => s.length === '0:10.057' && Math.abs(lufs(s) + 22.9) <= .2, 'master for streaming': s => s.length === '0:19.865' && Math.abs(lufs(s) + 14) <= .2, 'restore a cylinder': s => s.length === '0:20.000' && Math.abs(lufs(s) + 22.8) <= .3, 'take the hiss off': s => s.length === '0:14.533' && Math.abs(lufs(s) + 18.1) <= .2 }
        const said = () => inside(d => { const r = document.querySelector('audio-repl').getBoundingClientRect(); return { chain: [...d.querySelectorAll('.chain-step > .chain-edit')].map(e => (e.getAttribute('aria-label') ?? e.textContent).trim().split(/\s+/)[0].toLowerCase()), length: d.querySelector('.clock .length').textContent.trim(), level: d.querySelector('.readout').textContent.replace(/\s+/g, ''), seen: r.top >= -1 && r.bottom <= innerHeight + 1 } })
        const state = () => page.evaluate(async () => { const d = document.querySelector('audio-repl iframe').contentDocument, now = await document.querySelector('audio-repl').sound()
          return { file: now?.file, marked: [...document.querySelectorAll('#recipes .preset[aria-pressed="true"]')].map(b => b.value).join(), tips: [...d.querySelectorAll('[title], [data-tip], [data-popoff-title]')].map(x => x.getAttribute('title') || x.dataset.tip || x.dataset.popoffTitle || '') } })
        const opened = f => page.waitForFunction(f => document.querySelector('audio-repl').sound().then(s => s?.file === f), f, { timeout: 30000 }).catch(() => {})
        const chained = n => page.waitForFunction(n => document.querySelector('audio-repl iframe').contentDocument.querySelectorAll('.chain-step > .chain-edit').length === n, n, { timeout: 30000 }).catch(() => {})
        const presets = await page.$$eval('#recipes .preset', bs => bs.map(b => [b.querySelector('.name').textContent.trim(), b.value, b.dataset.edits.split('|')])), off = [], ran = [], steps = []
        for (const [name, file, calls] of presets) {
          const before = (await state()).file
          await page.locator('#recipes .preset', { hasText: name }).click()
          await opened(file), await chained(calls.length)
          // (its edits rendered: what it says read again till it comes true, two minutes at the most)
          let s = await said()
          for (let t = 0; t < 240 && !SAYS[name]?.(s); t++) { await page.waitForTimeout(500); s = await said() }
          await page.waitForFunction(() => moods.at(-1) === 'rest', null, { timeout: 30000 }).catch(() => {})
          const st = await state(), names = calls.map(c => c.match(/^[\w-]+/)[0])
          ran.push(`${name}: ${s.length} ${s.level}`)
          if (st.file !== file || st.marked !== file || !st.tips.includes(about(file))) off.push(`${name}: open ${st.file}, marked ${st.marked}, its credit ${st.tips.includes(about(file)) ? 'its own' : 'not shown'}`)
          if (!names.every(n => listed.includes(n)) || s.chain.join() !== names.join() || !SAYS[name]?.(s) || !s.seen) off.push(`${name}: ${s.chain.join(' ')} ${s.length} ${s.level}${s.seen ? '' : ', the editor out of sight'}`)
          // (Undo: each edit, then the sound)
          for (let k = calls.length; k > 0; k--) { await frame.locator('.head-end .undo').click(), await chained(k - 1), await page.waitForTimeout(300) }
          const kept = (await state()).file
          await page.waitForTimeout(500), await frame.locator('.head-end .undo').click(), await opened(before)
          steps.push(`${calls.length} + 1: ${kept === file ? 'its sound as it was' : kept}, then ${(await state()).file === before ? 'the one before' : 'not the one before'}`)
          if (kept !== file || (await state()).file !== before) off.push(`${name}: undo ${steps.at(-1)}`)
        }
        // (another sound, of the catalogue, that no preset opens: none marked once the row is pointed at)
        await page.evaluate(() => document.querySelector('audio-repl').open('music/classical/goldberg-aria.mp3'))
        await page.mouse.move(0, 0), await page.locator('#recipes .preset').first().hover(), await page.waitForTimeout(500)
        const other = await state()
        await frame.locator('.head-end .undo').click(), await opened('speech/gettysburg-address.mp3'), await length('0:15.000')
        await page.mouse.move(0, 0), await page.locator('#recipes .preset').first().hover(), await page.waitForTimeout(400)
        const back = await state()
        await page.mouse.move(0, 0), await page.evaluate(() => scrollTo(0, 0))
        check(presets.length === 5 && !off.length && !other.marked && back.file === 'speech/gettysburg-address.mp3' && back.marked === back.file && (await made()).length === 0, `each preset pressed, its sound opened and marked, its own credit in the playground, its edits made, in order, each one its list holds, and what it says comes true (${ran.join('; ')}); a press 1 + its edits' steps, undo taking them back (${steps.join('; ')})${off.length ? `: not ${off.join('; ')}` : ''}; another sound (the Goldberg Aria): none marked; the opening sound back`)
      }

// ----

    // a recipe pressed with the editor partly out of sight: the editor in sight at once, no scroll on the way (its edit
    // not made here, the element's edit() a no-op: the scroll alone is asked)
    if (existsSync(AUDIO)) {
      await page.waitForFunction(() => typeof document.querySelector('audio-repl')?.edit === 'function', null, { timeout: 30000 }).catch(() => {})
      await page.evaluate(() => { document.querySelector('audio-repl').edit = () => {}; scrollTo(0, document.querySelector('.recipes').getBoundingClientRect().bottom + scrollY - innerHeight + 200) })
      await page.locator('#recipes .preset').nth(1).click()
      const seen = await page.evaluate(() => new Promise(done => requestAnimationFrame(() => { const r = document.querySelector('audio-repl').getBoundingClientRect(); done(r.top >= -1 && r.bottom <= innerHeight + 1) })))
      check(seen, 'a recipe pressed, the editor in sight at once')
    }

// ----

      // the presets on a phone: one under another, a list rather than a row scrolled sideways, each icon on the
      // content's left edge, nothing scrolled sideways, nothing faded
      const recipes = await page.$eval('#recipes', e => { const r = x => x.getBoundingClientRect(), c = getComputedStyle, w = document.querySelector('#slogan'), col = [r(w).left + parseFloat(c(w).paddingLeft), r(w).right - parseFloat(c(w).paddingRight)], cells = [...e.querySelectorAll('.preset')]
        return { n: cells.length, lines: new Set(cells.map(k => Math.round(r(k).top))).size, past: [e].filter(x => /auto|scroll/.test(c(x).overflowX)).length + Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth), masked: c(e).maskImage !== 'none' || c(e).webkitMaskImage !== 'none', words: Math.max(...cells.map(k => Math.abs(r(k.querySelector('.icon')).left - col[0]))) } })
      check(recipes.lines === recipes.n && recipes.n === 5 && !recipes.past && !recipes.masked && recipes.words < 1, `the presets on a phone:

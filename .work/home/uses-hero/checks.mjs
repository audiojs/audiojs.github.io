// The checks of the cases in the opening, as they stood in scripts/home-test.mjs on 24 Nov 2026 (inside its block on
// the home as written: `open`, `check` its own).
      // The cases, four forms on their key: the dark as written, the light (the owner, 22 Nov: "adding a variant
      // \"light\" for the \"repair a recording\" in dark mode"), and two in the opening (22 Nov: "the \"Prepare a
      // podcast take\" etc switch can actually be part of the main page ... fit so that the hero ends with the bottom
      // tabs switching the example"; 23 Nov: "there must be a divider line after time/stats", "Each case should be
      // hoverable-tooltip itself"; 24 Nov: "Hero is overloaded now ... I would maybe try only two variants of hero -
      // first - without code section, with 2-3 columns of cases, narrow bottom part ... code section is part of the
      // widget. Second variant - no code section in the widget, but code section right in the hero as it is now,
      // denoised", "I tend to feel like we just need cases as one line under the tabs, decluttered ... cases should
      // not open a file - they should apply a set of ops, like preset, to current file", "the header note can be in
      // the about section description")
      { const { page: lit, context: one } = await open('/?uses=light')
        await lit.waitForFunction(() => document.querySelector('#uses')?.dataset.variant === 'light', null, { timeout: 10000 }).catch(() => {})
        const light = await lit.evaluate(() => { const u = document.querySelector('#uses'), root = getComputedStyle(document.documentElement), k = getComputedStyle(u); return { leaf: k.getPropertyValue('--leaf').trim() === root.getPropertyValue('--leaf').trim(), ground: k.backgroundColor, dots: k.backgroundImage, room: parseFloat(k.paddingTop), ink: getComputedStyle(u.querySelector('.scene h3')).color } })
        await one.close()
        check(light.leaf && light.dots === 'none' && light.room >= 32 && light.ground !== 'rgba(0, 0, 0, 0)', `the cases on the light (?uses=light): the sheet's ground filled, no dot under their words, a step of room over their first line (${light.ground}, ${light.room} px)`)
        // (the cases in the opening at a window's size: where its parts stand; `form`, which of the two; `touch`, under
        // a finger, a pointer that does not hover; `ask`, what else the address says; `then`, what is done on the page
        // after)
        const cards = p => p.evaluate(() => [...document.querySelectorAll('#uses .does')].filter(c => c.matches(':popover-open')).map(c => c.id).join())
        const middle = (p, sel) => p.evaluate(q => { const b = document.querySelector(q).getClientRects()[0]; return [b.left + b.width / 2, b.top + b.height / 2] }, sel)
        const script = p => p.evaluate(() => document.querySelector('#sound').code.split('\n').slice(2).map(l => l.trim()).join(' '))
        const hero = async (viewport, { touch, ask = '', form = 'hero', then } = {}) => { const { page: p, context } = await open(`/?uses=${form}` + ask, viewport, touch && { hasTouch: true })
          await p.waitForFunction(f => document.querySelector('#uses')?.dataset.variant === f && [...document.styleSheets].some(s => /uses-hero/.test(s.href ?? '')) && document.querySelector('#about-podcast'), form, { timeout: 10000 }).catch(() => {})
          await p.waitForTimeout(600)
          const at = await p.evaluate(() => { const r = e => e.getBoundingClientRect(), q = s => document.querySelector(s), u = q('#uses'), cases = u.querySelector('.cases'), clear = c => c === 'rgba(0, 0, 0, 0)'
            // a baseline: the foot of an empty inline box at a line's end
            const base = e => { const m = Object.assign(document.createElement('span'), { style: 'display:inline-block;width:0;height:0' }); e.append(m); const y = r(m).bottom; m.remove(); return y }
            const names = [...cases.querySelectorAll(':scope > label')], note = [...q('.hero .more').children], ways = [...u.querySelectorAll('.lang label')].filter(l => l.checkVisibility()), box = r(u.querySelector('.scenes'))
            const lead = q('.lead'), word = lead.querySelector('a'), w = r(word), range = document.createRange(); range.selectNodeContents(lead)
            const ink = [...range.getClientRects()].filter(b => b.width > 1), how = [...u.querySelectorAll('.how')].find(e => e.checkVisibility())
            return { foot: r(u).bottom - innerHeight, top: r(u).top, tall: r(u).height, cell: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dot')), dark: getComputedStyle(u).getPropertyValue('--leaf').trim() === getComputedStyle(document.documentElement).getPropertyValue('--dark').trim(), editor: r(q('#sound')).height, rule: getComputedStyle(q('.sheet.night'), '::after').content !== 'none', sheet: r(q('.sheet.night')).top,
              what: [...u.querySelectorAll('.what')].some(e => e.checkVisibility()), turn: [...u.querySelectorAll('.turn label')].some(e => e.checkVisibility()), code: !!how, signs: u.querySelectorAll('.info').length, card: getComputedStyle(cases).getPropertyValue('--card').trim(), preset: getComputedStyle(cases).getPropertyValue('--preset').trim(), controls: q('#sound').getAttribute('controls'),
              lefts: names.map(l => Math.round(r(l).left)), rights: names.map(l => Math.round(r(l).right)), tops: names.map(l => Math.round(r(l).top)), mids: names.map(l => (r(l).top + r(l).bottom) / 2), edge: [Math.round(box.left), Math.round(box.right)], mid: (box.top + box.bottom) / 2,
              ways: how ? { lefts: ways.map(l => Math.round(r(l).left)), tops: ways.map(l => Math.round(r(l).top)), box: ways.map(l => `${Math.round(r(l).width)}x${Math.round(r(l).height)}`).join(), right: Math.max(...ways.map(l => r(l).right)), foot: Math.max(...ways.map(l => r(l).bottom)), words: ways.map(l => r(l.querySelector('span')).width > 2).join(), named: ways.every(l => l.textContent.trim() && (l.title || l.dataset.popoffTitle || '').split('\n').length === 2 && (l.title || l.dataset.popoffTitle).startsWith(l.textContent.trim())), lit: ways.map(l => !clear(getComputedStyle(l).backgroundColor)).join(), code: [r(how).top, r(how).right], bars: [getComputedStyle(how).scrollbarColor, getComputedStyle(how.querySelector('.cm-scroller') ?? how).scrollbarColor, getComputedStyle(how).scrollbarWidth, getComputedStyle(how.querySelector('.cm-scroller') ?? how).scrollbarWidth] } : { n: ways.length },
              cards: [...u.querySelectorAll('.scene')].every(sc => { const c = document.getElementById(`about-${sc.dataset.case}`), said = [...sc.querySelectorAll('.what > p')], pick = document.getElementById(`case-${sc.dataset.case}`); return !!c && c.matches('.does[popover][role="tooltip"]') && pick.getAttribute('aria-describedby') === c.id && said.length === 3 && c.textContent === said.map(p => p.textContent).join('') && c.querySelectorAll('a').length === said.reduce((n, p) => n + p.querySelectorAll('a').length, 0) }),
              titleBase: base(q('#title .t')), titleRight: r(q('#title .t')).right, leadBase: base(lead), leadLeft: Math.min(...ink.map(b => b.left)), leadRight: Math.max(...ink.map(b => b.right)), lines: new Set(ink.map(b => Math.round(b.top))).size, menu: r(q('.site-top nav')).left,
              note: note.filter(s => s.checkVisibility()).length, reached: document.elementFromPoint(w.left + w.width / 2, w.top + w.height / 2) === word, wide: document.documentElement.scrollWidth - innerWidth } })
          const more = await then?.(p)
          await context.close()
          return { ...at, more } }
        const near = (a, b, by = 1) => Math.abs(a - b) <= by
        // The first form (?uses=hero): the cases one line, no code; a name's card over it; a name pressed a preset on
        // the sound that is open
        const line = await hero(undefined, { then: async p => {
          const name = 'label[for="case-repair"]', out = {}
          await p.mouse.move(...await middle(p, `#uses .cases > ${name}`)); await p.waitForTimeout(50); await p.mouse.move(700, 300); await p.waitForTimeout(450)
          out.crossed = await cards(p)
          await p.mouse.move(...await middle(p, `#uses .cases > ${name}`)); await p.waitForTimeout(450)
          out.rested = await cards(p)
          out.over = await p.evaluate(() => { const card = document.querySelector('#about-repair'), c = card.getBoundingClientRect(), n = document.querySelector('#uses .cases > label[for="case-repair"]').getBoundingClientRect(); return { on: c.bottom <= n.top + 1 && c.left < (n.left + n.right) / 2 && c.right > (n.left + n.right) / 2 && c.top >= 0 && card.dataset.side === 'top', said: [...card.querySelectorAll('p')].filter(e => e.checkVisibility()).map(e => e.className || 'does').join() } })
          const link = await middle(p, '#about-repair a')
          await p.mouse.move(...link, { steps: 8 }); await p.waitForTimeout(450)
          out.inside = await cards(p), out.link = await p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('href') ?? '', link)
          await p.mouse.move(700, 300); await p.waitForTimeout(500)
          out.left = await cards(p)
          out.first = await script(p)
          await p.mouse.click(...await middle(p, '#uses .cases > label[for="case-key"]')); await p.waitForTimeout(450)
          out.pressed = await cards(p), out.key = await script(p), out.id = await p.evaluate(() => document.querySelector('#uses .cases > input:checked')?.id)
          out.made = await p.waitForFunction(() => Math.abs(document.querySelector('#sound').duration - 25) < .2 && !document.querySelector('#sound').working, null, { timeout: 30000 }).then(() => true, () => false)
          out.chain = (await p.frameLocator('#sound iframe').locator('.embed-chain').innerText().catch(() => '')).replace(/\s+/g, ' ').trim()
          await p.mouse.click(...await middle(p, '#uses .cases > label[for="case-master"]')); await p.waitForTimeout(300)
          out.master = await script(p)
          await p.mouse.click(...await middle(p, '#uses .cases > label[for="case-podcast"]')); await p.waitForTimeout(300)
          out.back = await script(p), out.foot = await p.evaluate(() => document.querySelector('#uses').getBoundingClientRect().bottom - innerHeight)
          out.error = await p.evaluate(() => document.querySelector('#sound').error)
          await p.mouse.move(700, 300); await p.waitForTimeout(350)
          // (the keys: the focus brought to a radio from elsewhere; the press before left it on the one pressed)
          await p.evaluate(() => { document.activeElement.blur(); document.querySelector('#case-repair').focus() }); await p.waitForTimeout(400)
          out.focused = await cards(p)
          await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(450)
          out.blurred = await cards(p)
          // (the other form, from its key: the page loaded anew there, the editor made without its own code)
          await Promise.all([p.waitForURL(/[?&]uses=hero-code\b/, { timeout: 10000 }).catch(() => {}), p.evaluate(() => document.querySelector('#uses .pick button[value="hero-code"]').click())])
          out.anew = await p.evaluate(() => [new URLSearchParams(location.search).get('uses'), document.querySelector('#sound')?.getAttribute('controls')].join(' | '))
          return out } })
        const gaps = line.lefts.slice(1).map((x, i) => x - line.rights[i])
        check(near(line.foot, 0) && near(line.tall, 4 * line.cell) && line.editor >= 320 && line.rule && near(line.sheet, line.top) && !line.what && !line.turn && !line.code && !line.ways.n && !line.signs && !line.note && /\bcode\b/.test(line.controls) && line.wide <= 0,
          `the cases in the opening, the first form (?uses=hero), 1440 by 900: the first screen ends on them (${line.foot.toFixed(1)} px off the window's foot), four cells tall (${line.tall.toFixed(0)} px), the editor ${line.editor.toFixed(0)} px; the opening's rule under the editor's time, over them; no code and no ways it is said here (the editor keeps its own code, a press on its sign away), no words beside, no chevrons, no sign after a name; the opening's note out of sight`)
        check(line.lefts.length === 5 && new Set(line.tops).size === 1 && line.lefts[0] === line.edge[0] && near(line.rights[4], line.edge[1]) && gaps.every(g => g >= 16 && near(g, gaps[0], 1.5)) && line.mids.every(y => near(y, line.mid, 1.5)),
          `the cases one line of names, from the content's left edge to its right (${line.lefts[0]} to ${line.rights[4]} px), the room between them alike (${gaps.join(', ')} px), in the middle of their four cells`)
        check(line.card === 'top' && line.cards && !line.more.crossed && line.more.rested === 'about-repair' && line.more.over.on && line.more.over.said === 'does,like' && line.more.inside === 'about-repair' && line.more.link.startsWith('https://') && !line.more.left && !line.more.pressed && line.more.focused === 'about-repair' && !line.more.blurred,
          `a name its own card, over it: what the case does and the tools it does the work of, no recording's credit, a preset opening none (${line.more.over.said}); none for a name crossed, one for a name rested on; the pointer taken into it, it stays, a link of it under the pointer; gone once left; none after a press while the pointer stays; by the keys, the card of the radio focused`)
        check(line.preset && line.more.first === "await audio('/samples/sacred/song-celestial-12.mp3') .trim() .normalize('podcast') .save('episode.mp3')" && line.more.id === 'case-key' && line.more.key === "await audio('/samples/sacred/song-celestial-12.mp3') .stretch(1.25) .pitch(-3) .save('practice.mp3')" && line.more.made && /Stretch/.test(line.more.chain) && /Pitch/.test(line.more.chain) && !/Trim/.test(line.more.chain)
          && line.more.master === "await audio('/samples/sacred/song-celestial-12.mp3') .master(await audio('/samples/music/8-bit/battle-loop.mp3')) .save('master.wav')" && line.more.back === line.more.first && !line.more.error && near(line.more.foot, 0),
          `a name pressed is a preset ("cases should not open a file - they should apply a set of ops, like preset, to current file"): the sound open stays, the case's calls in the place of those on it (${line.more.key}), made in the editor, its row of edits saying them (${line.more.chain}); the next, and back to the first, the same sound; no error; the first screen as it was`)
        check(line.more.anew === 'hero-code | sound play clock loop before history save link loudness rate channels view', `the other form from this one's key: the page loaded anew at its address, the editor made without its own code (${line.more.anew})`)
        check(line.leadBase > line.titleBase + 40, `in a window 900 px tall the sentence under the title (${(line.leadBase - line.titleBase).toFixed(0)} px under its baseline)`)
        const short = await hero({ width: 1440, height: 800 })
        check(near(short.leadBase, short.titleBase, .5) && short.lines === 2 && short.leadLeft > short.titleRight + 24 && short.menu - short.leadRight >= 48 && short.reached && !short.note && near(short.foot, 0) && short.editor >= 320 && short.wide <= 0,
          `in a shorter one (1440 by 800) the words one row: the sentence's last line on the title's baseline (${short.leadBase.toFixed(1)}, ${short.titleBase.toFixed(1)}), ${(short.leadLeft - short.titleRight).toFixed(0)} px after the title and ${(short.menu - short.leadRight).toFixed(0)} px before the menu, its words under the pointer; the editor ${short.editor.toFixed(0)} px, the first screen ending on the cases`)
        const narrow = await hero({ width: 1101, height: 740 })
        check(narrow.leadBase > narrow.titleBase + 40 && new Set(narrow.tops).size === 1 && narrow.lefts[0] === narrow.edge[0] && near(narrow.rights[4], narrow.edge[1]) && narrow.lefts.slice(1).every((x, i) => x - narrow.rights[i] >= 16) && near(narrow.foot, 0) && narrow.editor >= 320 && narrow.wide <= 0,
          `at the form's narrowest and lowest (1101 by 740) the sentence under the title; the names still one line, ${Math.min(...narrow.lefts.slice(1).map((x, i) => x - narrow.rights[i]))} px between two at the least; the first screen ending on the cases (${narrow.foot.toFixed(1)} px), the editor ${narrow.editor.toFixed(0)} px`)
        const pale = await hero(undefined, { ask: '&theme=light' })
        check(near(pale.foot, 0) && pale.dark && pale.rule && !pale.what && pale.card, `on the site's light ground (&theme=light) the cases the opening's still: on its dark, its rule over them, the first screen ending on them (${pale.foot.toFixed(1)} px)`)
        const low = await hero({ width: 1280, height: 720 })
        const finger = await hero(undefined, { touch: true })
        check(low.what && !low.card && !low.preset && low.foot > 100 && low.note === 3 && low.ways.words === 'true,true,true' && finger.what && !finger.card && !finger.preset && finger.foot > 100 && finger.note === 3,
          `lower than 740 px (1280 by 720), and under a finger, which opens no card, the cases as written: what each does in sight beside its code, the ways a row of words over it, the opening's note, a case its own recording, under the opening (${low.foot.toFixed(0)} and ${finger.foot.toFixed(0)} px past the window's foot)`)
        // The second form (?uses=hero-code): the names a list beside the code, the ways a row of signs over it; the
        // editor without its own code; a case opens its recording, as written
        const coded = await hero(undefined, { form: 'hero-code', then: async p => {
          const out = { widget: await p.frameLocator('#sound iframe').locator('.embed-code').count() }
          await p.mouse.move(...await middle(p, '#uses .cases > label[for="case-repair"]')); await p.waitForTimeout(450)
          out.rested = await cards(p)
          out.beside = await p.evaluate(() => { const card = document.querySelector('#about-repair'), c = card.getBoundingClientRect(), names = [...document.querySelectorAll('#uses .cases > label')].map(l => l.getBoundingClientRect()), how = [...document.querySelectorAll('#uses .how')].find(e => e.checkVisibility()).getBoundingClientRect(); return { on: c.left >= Math.max(...names.map(b => b.right)) && c.right <= how.left && c.bottom <= innerHeight && card.dataset.side === 'right', said: [...card.querySelectorAll('p')].filter(e => e.checkVisibility()).map(e => e.className || 'does').join() } })
          await p.mouse.move(700, 300); await p.waitForTimeout(450)
          await p.mouse.click(...await middle(p, '#uses .lang label[for="lang-sh"]'))
          await p.mouse.click(...await middle(p, '#uses .cases > label[for="case-repair"]')); await p.waitForTimeout(300)
          out.repair = await script(p)
          await p.mouse.move(700, 300); await p.waitForTimeout(300)
          const how = () => p.evaluate(() => { const h = [...document.querySelectorAll('#uses .how')].find(e => e.checkVisibility()); return { runs: h.scrollHeight - h.clientHeight, bar: getComputedStyle(h).scrollbarColor, sh: h.querySelector('pre.sh').checkVisibility(), foot: document.querySelector('#uses').getBoundingClientRect().bottom - innerHeight, at: (b => [b.left + b.width / 2, b.top + b.height / 2])(h.getBoundingClientRect()) } })
          out.idle = await how()
          await p.mouse.move(...out.idle.at); await p.waitForTimeout(200)
          out.pointed = await how()
          return out } })
        const clear = /^rgba\(0, 0, 0, 0\) rgba\(0, 0, 0, 0\)$/
        check(near(coded.foot, 0) && near(coded.tall, 13 * coded.cell) && coded.editor >= 320 && coded.rule && !coded.what && !coded.turn && !coded.note && coded.code && !coded.preset && coded.wide <= 0
          && new Set(coded.lefts).size === 1 && coded.lefts[0] === coded.edge[0] && coded.tops.every((t, i) => !i || near(t - coded.tops[i - 1], 1.75 * coded.cell)),
          `the second form (?uses=hero-code), 1440 by 900: the first screen ends on the cases (${coded.foot.toFixed(1)} px), 13 cells (${coded.tall.toFixed(0)} px), the editor ${coded.editor.toFixed(0)} px; the names a list on the content's left edge, a name ${coded.tops[1] - coded.tops[0]} px under the one before ("Distance between cases (line-height) can be a bit more"), the code beside them; the note out of sight`)
        check(new Set(coded.ways.tops).size === 1 && new Set(coded.ways.lefts).size === 3 && coded.ways.box === '24x24,24x24,24x24' && coded.ways.words === 'false,false,false' && coded.ways.named && coded.ways.lit === 'true,false,false' && near(coded.ways.right, coded.ways.code[1]) && coded.ways.foot <= coded.ways.code[0],
          `the three ways their signs alone, in a row ("the icons should be likely horizontally, not vertically"), each named by its tooltip, the one chosen on a lit ground; over the code at its right end, a row of their own (${(coded.ways.code[0] - coded.ways.foot).toFixed(0)} px over it: "should not overlap with the scroll")`)
        check(clear.test(coded.ways.bars[0]) && clear.test(coded.ways.bars[1]) && coded.ways.bars[2] === 'thin' && coded.ways.bars[3] === 'thin' && coded.more.idle.sh && coded.more.idle.runs > 20 && clear.test(coded.more.idle.bar) && !clear.test(coded.more.pointed.bar) && near(coded.more.idle.foot, 0),
          `the code's scrollbars one make, down and along, thin, not in sight till the code is pointed at ("the scroll must be transparent (not visible in idle state, only on hover/scroll - use default css, not js), second h and v scroll must be same style"): a terminal's printout ${coded.more.idle.runs} px longer than its room scrolls in it, the first screen as it was`)
        check(coded.more.widget === 0 && !/\bcode\b/.test(coded.controls) && coded.card === 'right' && coded.more.rested === 'about-repair' && coded.more.beside.on && coded.more.beside.said === 'does,like,heard' && /florence-nightingale\.mp3/.test(coded.more.repair) && /\.auto\(\)/.test(coded.more.repair),
          `the editor there without its own code ("We either need to remove code icon from the widget or remove code section from the hero": ${coded.controls}); a name's card beside the names, its recording's credit in it; a name pressed opens its case, its recording with it (${coded.more.repair})`) }

// And the checks of the cases and the opening's editor as one sound (21 to 24 Nov):
        // The cases and the opening's editor, one sound (the owner, 21 Nov: "the 'repair a recording' thing - I think that
        // it must be linked with the hero example - hero should open the recording with one operation applied ... the
        // code reflects what's there in the hero example, - adding code ops adds them in the hero and vice-versa. Next,
        // we can switch the example to next one"): the editor opens on the first case's script; each case's script opens
        // a recording of samples/ by its address, credited under the case's words; its code names the editor, and nothing
        // plays under it ("since we bind code to the hero now, we don't need separate code playback"): the page runs no
        // engine of its own
        check(made.scripts.length === 5 && made.hero.written === made.scripts[0] && made.hero.code === made.scripts[0] && made.hero.opens === made.opened[0].join() && made.hero.saves === 'episode.mp3' && made.hero.duration > 15 && made.hero.duration < 20 && !made.hero.error, `the opening's editor opens on the first case's script, the cheap one (the owner, 22 Nov: "maybe we can start with some other cheaper example? Like trim, normalize"): the recording trimmed and normalized (${made.hero.opens}, ${made.hero.duration.toFixed(2)} s of its 20; ${made.hero.error || 'no error'}), as the page writes it in both`)
        check(made.opened.every(files => files.length && files.every(f => listed.includes(f))) && made.heard.every(h => /[Pp]ublic domain|CC0|CC BY-SA 3\.0/.test(h)) && made.named && made.asked === 0, `each case's script opens a recording of samples/ by its address (${made.opened.map(f => f.map(x => x.split('/').pop()).join(' + ')).join('; ')}), credited under the case's words; its code names the editor, its sound, and nothing plays under it; the page asks for no engine and no recording of its own`)
        await plain.locator('#uses .cases .turn label[data-of="podcast"][for="case-repair"]').click()
        const next = await read()
        await plain.locator('#uses .cases .turn label[data-of="repair"][for="case-podcast"]').click(); await plain.locator('#uses .cases .turn label[data-of="podcast"][for="case-deslop"]').click()
        const last = await read()
        check(next.seen === rest.cases[1] && last.seen === rest.cases[4], `the chevrons turn the cases: on to ${next.seen}, back past the first to ${last.seen}`)
        // a case chosen, its script the editor's; the code typed in, the editor's; an edit made in the editor, the code's
        const hero = plain.locator('#sound'), heard = () => hero.evaluate(e => ({ code: e.code, duration: e.duration, working: e.working, playing: e.playing, time: e.time, saves: e.saves.join(), error: e.error }))
        const till = async (ok, ms = 60000) => { for (const end = Date.now() + ms; ;) { const now = await heard(); if (ok(now) || Date.now() > end) return now; await plain.waitForTimeout(100) } }
        // the last case, a generated track remastered: deslop() runs in the editor, the track as long as it came
        // (the element says the script it was given at once, its sound's length and what it saves once the frame has them)
        const slop = await till(now => /two-planets/.test(now.code) && /deslop\(\)/.test(now.code) && now.saves === 'remaster.wav' && Math.abs(now.duration - 15.96) < .05 && !now.working)
        check(/two-planets/.test(slop.code) && Math.abs(slop.duration - 15.96) < .05 && slop.saves === 'remaster.wav' && !slop.error, `the last case, a generated track remastered: deslop() runs in the editor (${slop.duration.toFixed(2)} s, to save as ${slop.saves}; ${slop.error || 'no error'})`)
        await plain.locator('#uses .cases > label[for="case-key"]').click()
        const keyed = await till(now => /prelude-in-c/.test(now.code) && now.duration > 0 && !now.working)
        const code = plain.locator('#uses [data-case="key"] audio-code')
        await code.evaluate(c => { c.value = c.value.replace(".pitch(-3)", ".pitch(-3)\n  .fade(1)"); c.dispatchEvent(new Event('input', { bubbles: true })) })
        const typed = await till(now => /fade\(1\)/.test(now.code))
        await hero.evaluate(e => e.edit('reverse'))
        await plain.waitForFunction(() => /reverse/.test(document.querySelector('#uses [data-case="key"] audio-code').value), null, { timeout: 30000 }).catch(() => {})
        const mirrored = await code.evaluate(c => c.value.split('\n').slice(2).map(l => l.trim()).join(' '))
        await plain.locator('#uses .cases > label[for="case-podcast"]').click()
        const voice = await till(now => /song-celestial/.test(now.code) && now.duration > 15 && now.duration < 20 && !now.working)
        check(/prelude-in-c/.test(keyed.code) && /song-celestial/.test(voice.code) && voice.duration > 15 && voice.duration < 20 && !voice.error, `a case chosen, its script is the editor's: the prelude, then the podcast take, trimmed to ${voice.duration.toFixed(2)} s of the recording's 20 (${voice.error || 'no error'})`)
        check(/fade\(1\)/.test(typed.code) && mirrored === "await audio('/samples/music/classical/prelude-in-c.mp3') .stretch(1.25) .pitch(-3) .fade(1) .reverse() .save('practice.mp3')", `what is typed in the code is the editor's; an edit made in the editor is written in the code, before its save: ${mirrored}`)
        check(voice.code === made.scripts[0], 'back at the first case, its own script again')

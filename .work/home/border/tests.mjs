    // (the frame's size, a workshop while it is chosen (the owner, 18 Nov: "let's make a workshop with chosing border
    // size. I think we can enlarge the side border a bit"): the page's own forms, on the root (#border, home/variants.js),
    // its key in the body along the window's foot, clear of the frame. Each size it offers, by the address (?border=…),
    // at 1440 × 900 and 1920 × 1080: the left bar, the right (the scrollbar's track and the band of the dark past it)
    // and the top bar each as thick as the size (bar.css --edge, --edge-top), the top the scrollbar's where the sides
    // alone are set (sides, at 24); the content, its columns and its gaps whole cells, the margins and the content the
    // sheet between the bars; the playground from the window's very left edge to the scrollbar, one frame, made with the
    // page's lengths as they are (made again where it had read them before the size came: its inset as given names the
    // frame's side as it is), its words on the content's edges; the page no wider than the window. Then a size pressed
    // (32, where the content is narrower at 1440, so a playground with the old lengths would stand off its edges), the
    // same, the address saying it; the first pressed, the scrollbar's again. In a phone's browser, where the scrollbar
    // takes no room, no frame at any size: no bar, the strip over the header 3 px, no key)
    {
      const root = await page.$eval('html', h => ({ key: h.id, names: (h.dataset.variants ?? '').split(' ').filter(Boolean) }))
      const [first] = root.names, bar = span.bar
      const want = n => n === first ? [bar, bar] : n === 'sides' ? [24, bar] : [+n, +n]
      const ready = (p, n) => p.waitForFunction(([n, first]) => { const de = document.documentElement, repl = document.querySelector('audio-repl'); return (n === first ? !('variant' in de.dataset) : de.dataset.variant === n && [...document.styleSheets].some(s => s.href?.endsWith(`/home/variants/border-${n}.css`) && s.cssRules.length)) && 'ready' in (repl?.dataset ?? {}) && repl.querySelector('iframe')?.contentDocument?.querySelector('.status') }, [n, first], { timeout: 40000 }).then(() => p.waitForTimeout(400), () => {})
      const frame = p => p.evaluate(() => {
        const r = q => document.querySelector(q).getBoundingClientRect(), de = document.documentElement, b = getComputedStyle(document.body), px = v => Math.round(v * 10) / 10
        const repl = document.querySelector('audio-repl'), f = repl.querySelector('iframe'), fr = f.getBoundingClientRect(), st = f.contentDocument.querySelector('.status'), sb = st.getBoundingClientRect(), sc = getComputedStyle(st)
        return { track: px(innerWidth - de.getBoundingClientRect().right), left: px(r('body').left), right: px(innerWidth - r('.sheet').right), top: px(r('.site-load').height), head: px(r('.site-top').top),
          lengths: ['--content', '--column', '--gap', '--frame', '--frame-r'].map(n => parseFloat(b.getPropertyValue(n))), sheet: px(r('.sheet').width),
          repl: [px(r('audio-repl').left), px(innerWidth - r('audio-repl').right)], frames: repl.querySelectorAll('iframe').length, edge: getComputedStyle(de).getPropertyValue('--edge').trim(), given: JSON.parse(new URL(f.src).searchParams.get('ui') ?? '{}').inset?.[0] ?? '',
          words: [sb.left + parseFloat(sc.paddingLeft), innerWidth - fr.right + fr.width - (sb.right - parseFloat(sc.paddingRight))].map(px), edges: [r('.site-brand').left, innerWidth - r('.site-gh').right].map(px), wide: de.scrollWidth - de.clientWidth }
      })
      const held = (got, [side, top]) => got.left === side && got.right === side && got.track === bar && got.top === top && got.head === top && got.lengths.slice(0, 3).every(v => v > 0 && v % 16 === 0) && Math.abs(got.lengths[3] + got.lengths[0] + got.lengths[4] - got.sheet) < .5
        && got.repl.join() === [0, bar].join() && got.frames === 1 && got.given.startsWith(`calc(${got.edge} `) && got.words.every((v, k) => Math.abs(v - got.edges[k]) <= 1.5) && got.wide <= 0
      const said = (n, got) => `${n}: the left ${got.left}, the right ${got.right} (the track ${got.track}), the top ${got.top} px, the header under it at ${got.head}; the content ${got.lengths[0] / 16} cells, its columns ${got.lengths[1] / 16}, its gaps ${got.lengths[2] / 16}, its margins ${got.lengths[3]} and ${got.lengths[4]} px; the playground ${got.repl}, ${got.frames} frame given ${got.given.slice(0, 12)}…, its words ${got.words} on the content's edges ${got.edges}; ${got.wide} px past the window`
      check(root.key === 'border' && root.names.join() === 'scrollbar,20,24,32,sides', `the frame's sizes the page's own forms, on the root, ?${root.key}=: ${root.names.join(', ')}`)
      for (const [width, height] of [[1440, 900], [1920, 1080]]) {
        const { page: other, context } = await open('/', { width, height }), seen = []
        for (const n of root.names) {
          if (n !== first) await other.goto(`${base}/?border=${n}`)
          await ready(other, n)
          const got = await frame(other)
          seen.push([n, got, held(got, want(n))])
        }
        check(seen.every(([, , ok]) => ok), `the frame at each size at ${width} × ${height}: ${seen.map(([n, got, ok]) => `${ok ? '' : 'NOT '}${said(n, got)}`).join('; ')}`)
        if (width === 1440) {
          // (the key: a button a size, the one showing lit, along the window's foot, clear of the frame; a size pressed
          // shows at once, the playground made again with it, the address saying it; the first pressed, the
          // scrollbar's again and the address without it)
          await other.goto(base + '/'), await ready(other, first)
          const key = () => other.evaluate(() => { const k = document.querySelector('body > .pick'), r = k?.getBoundingClientRect(); return k && { keys: [...k.querySelectorAll('button')].map(b => [b.textContent, b.value, b.ariaPressed].join(':')).join(), name: k.querySelector('.pick-name')?.textContent, box: [r.left, innerWidth - r.right, innerHeight - r.bottom].map(Math.round), address: location.search } })
          const was = await key()
          await other.locator('body > .pick button[value="32"]').click(), await ready(other, '32')
          const pressed = await key(), got = await frame(other)
          await other.locator('body > .pick button[value="scrollbar"]').click(), await ready(other, first)
          const back = await key(), again = await frame(other)
          check(was && was.keys === root.names.map((n, i) => `${i + 1}:${n}:${i === 0}`).join() && was.name === first && was.box[0] > 32 && was.box[1] > 32 && was.box[2] > 0 && was.box[2] <= 64
            && pressed.name === '32' && pressed.address === '?border=32' && held(got, want('32')) && back.name === first && !back.address && held(again, want(first)),
            `the frame's key along the window's foot, clear of the frame (${was?.box}), a button a size (${was?.keys}); 32 pressed: ${pressed.name}, ${pressed.address}, ${said('32', got)}; the scrollbar's pressed: ${back.name}, "${back.address}", ${said(first, again)}`)
        }
        await context.close()
      }
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), pocket = await context.newPage(), bare = []
      for (const n of root.names) {
        await pocket.goto(base + (n === first ? '/' : `/?border=${n}`))
        await pocket.waitForFunction(([n, first]) => n === first || document.documentElement.dataset.variant === n, [n, first], { timeout: 15000 }).catch(() => {})
        bare.push([n, await pocket.evaluate(() => { const de = document.documentElement, s = document.querySelector('.site-load').getBoundingClientRect(); return { edge: getComputedStyle(de).getPropertyValue('--edge').trim(), left: document.body.getBoundingClientRect().left, right: innerWidth - document.querySelector('.sheet').getBoundingClientRect().right, strip: s.height, head: document.querySelector('.site-top').getBoundingClientRect().top, form: de.dataset.variant ?? '', wide: de.scrollWidth - de.clientWidth, key: getComputedStyle(document.querySelector('body > .pick')).display } })])
      }
      await context.close()
      check(bare.every(([n, p]) => p.form === (n === first ? '' : n) && p.edge === '0px' && p.left === 0 && p.right === 0 && p.strip === 3 && p.head === 0 && p.wide <= 0 && p.key === 'none'), `in a phone's browser no frame at any size, no key (${bare.map(([n, p]) => `${n}: ${p.edge}, ${p.left} and ${p.right} at the sides, a strip ${p.strip} px over the header at ${p.head}, ${p.wide} px past the window`).join('; ')})`)
    }

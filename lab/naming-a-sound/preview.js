// The thumbnail in the lab's list: the blackbird as the tagger heard it (readings.json), its five best classes as meters
// on a panel, a mark across them at the bar, 0.5; the class that named it in the accent.
import { panel, css } from '../kit.js'
import { source, NAMED } from './listen.js'

const canvas = document.querySelector('canvas[data-naming-preview]')
const bird = canvas && await fetch(new URL('readings.json', import.meta.url)).then(r => r.json()).then(d => d.sounds.find(s => s.key === 'blackbird'), () => null)
function draw() {
  if (!canvas?.clientWidth) return
  const { ctx, W, H, dpr, T } = panel(canvas, 150)
  if (!bird) return
  const tags = bird.tags.slice(0, 5), from = source(bird.tags, bird.kind), pad = 18 * dpr, step = (H - 2 * pad) / (tags.length - 1), x = v => pad + v * (W - 2 * pad), h = 6 * dpr
  tags.forEach((t, i) => {
    const y = Math.round(pad + i * step - h / 2)
    ctx.fillStyle = css(T.rule)
    ctx.fillRect(x(0), y, x(1) - x(0), h)
    ctx.fillStyle = css(t.name === from?.name ? T.accent : T.ink3)
    ctx.fillRect(x(0), y, x(t.score) - x(0), h)
  })
  ctx.fillStyle = css(T.ink)
  ctx.fillRect(Math.round(x(NAMED)), pad - 10 * dpr, Math.max(1, Math.round(dpr)), H - 2 * pad + 20 * dpr)
}
draw()
addEventListener('resize', draw)

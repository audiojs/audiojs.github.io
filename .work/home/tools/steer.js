// The tools' shelves' rows with their arrows, home/index.js's block as it was till the owner took the arrows out
// (18 Nov: "we did not need slider buttons in categories - we had scroll-x for rows"). Its markup steer.html, its
// rules steer.css.
// The tools' shelves, a row each scrolled sideways (home/index.css): where a row holds more than is in sight, a fade at
// the sheet's edge says so (.more on its tray), gone at the row's end; two quiet arrows by the shelf's words move it a
// sight at a time, on or back, for a hand with no trackpad (shown only where the row holds more; the one it cannot go
// dimmed); the keys move it by the focus, the row following the tile focused. No drag: it would fight the tiles' links
{
  const rows = [...document.querySelectorAll('#tools .shelf')].map(s => ({ tray: s.querySelector('.tray'), row: s.querySelector('.tiles'), steer: s.querySelector('.steer') })).filter(s => s.row)
  const seen = ({ tray, row, steer }) => {
    const over = row.scrollWidth - row.clientWidth, at = row.scrollLeft
    tray.classList.toggle('more', over > 1 && at < over - 1)
    if (!steer) return
    steer.hidden = over <= 1
    steer.querySelector('.back').disabled = at <= 1
    steer.querySelector('.on').disabled = at >= over - 1
  }
  for (const s of rows) {
    s.row.addEventListener('scroll', () => seen(s), { passive: true })
    s.steer?.addEventListener('click', e => {
      const press = e.target.closest('button'), tile = s.row.querySelector('li')
      if (!press || !tile) return
      const step = tile.offsetWidth + parseFloat(getComputedStyle(s.row).columnGap), sight = Math.max(1, Math.floor((s.tray.clientWidth + parseFloat(getComputedStyle(s.row).columnGap)) / step))
      s.row.scrollBy({ left: (press.matches('.on') ? 1 : -1) * sight * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
    })
    seen(s)
  }
  if (rows.length) new ResizeObserver(() => rows.forEach(seen)).observe(document.querySelector('#tools'))
}

// A device's small cut, the home's menu's row of tools (the owner, 27 Nov: "the utils images should not have internal
// paddings, they can fit to the edges", "The small scale waveform images create antialias effects, I think we could
// make bars less frequent"). The drawing is panel.js's, a unit a pixel, a wave a bar 1 unit wide at every odd unit;
// drawn small at a scale that is no whole fraction of that, its bars fell between the screen's pixels, each a
// different grey: a moiré. The cut: the field alone, to its edges (VIEW: 192 by 96 units about the field's 188 by
// 90, so at six cells by three, 96 by 48 px, a unit is exactly half a pixel), and every second bar of a wave, of a
// wave's dotted form and of a spectrum's body, each drawn twice as wide by its stylesheet (home/index.css): a bar a
// pixel at every 2 px, the same on every bar, whole pixels on every screen.
// The bars kept stand at 3 mod 4 (15, 19 … 107, the one that meets the caret at the device's middle, 111 …).
// One place for the two that make the cut: scripts/home-menu.mjs, of the tools written into the page, and
// home/index.js, of the rest, which it takes from the blocks the page keeps
export const VIEW = '12 29 192 96'
const THINNED = /^(?:wv|dotted|bd)\b/

// a wave's path, bars alone (M x y V y, one after another), with every second bar; any other path as it is
export const thin = d => /^(?:M-?[\d.]+ -?[\d.]+V-?[\d.]+)+$/.test(d) ? d.replace(/M(-?[\d.]+) -?[\d.]+V-?[\d.]+/g, (bar, x) => (x - 3) % 4 === 0 ? bar : '') : d

// a device as the tools' block writes it (<svg class="pic" viewBox … preserveAspectRatio …>), cut
export const small = svg => svg
  .replace(/^<svg class="pic" viewBox="[^"]*" preserveAspectRatio="[^"]*"/, `<svg class="pic" viewBox="${VIEW}"`)
  .replace(/<path class="([^"]*)" d="([^"]*)"\/>/g, (path, cls, d) => THINNED.test(cls) ? `<path class="${cls}" d="${thin(d)}"/>` : path)

// the same of a device in the page (a clone of the block's own)
export function cut(pic) {
  pic.setAttribute('viewBox', VIEW)
  pic.removeAttribute('preserveAspectRatio')
  for (const path of pic.querySelectorAll('path')) if (THINNED.test(path.getAttribute('class') ?? '')) path.setAttribute('d', thin(path.getAttribute('d')))
  return pic
}

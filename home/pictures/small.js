// A device's small cut (the owner, 27 Nov, of the home's menu's row of tools: "the utils images should not have internal
// paddings, they can fit to the edges", "The small scale waveform images create antialias effects, I think we could
// make bars less frequent"; since 30 Nov the tools' own devices, the medium size: "Tools - definitely medium size is
// good"). The drawing is panel.js's, a unit a pixel, a wave a bar 1 unit wide at every odd unit; drawn small at a
// scale that is no whole fraction of that, its bars fell between the screen's pixels, each a different grey: a
// moiré. The cut: the field alone, to its edges (VIEW: 192 by 96 units about the field's 188 by 90, so at nine
// cells by four and a half, 144 by 72 px, a unit is exactly three quarters of a pixel), and every second bar of a
// wave, of a wave's dotted form and of a spectrum's body, each drawn twice as wide by its stylesheet
// (home/index.css): a bar 1.5 px at every 3, the same on every bar.
// The bars kept stand at 3 mod 4 (15, 19 … 107, the one that meets the caret at the device's middle, 111 …).
// Made by scripts/util-pages.mjs, of the tools' block as it is written
export const VIEW = '12 29 192 96'
const THINNED = /^(?:wv|dotted|bd)\b/

// a wave's path, bars alone (M x y V y, one after another), with every second bar; any other path as it is
export const thin = d => /^(?:M-?[\d.]+ -?[\d.]+V-?[\d.]+)+$/.test(d) ? d.replace(/M(-?[\d.]+) -?[\d.]+V-?[\d.]+/g, (bar, x) => (x - 3) % 4 === 0 ? bar : '') : d

// a device's waves with every second bar, nothing else of it touched: the tools' own page's, drawn whole
export const thinned = svg => svg.replace(/<path class="([^"]*)" d="([^"]*)"\/>/g, (path, cls, d) => THINNED.test(cls) ? `<path class="${cls}" d="${thin(d)}"/>` : path)
// a device as the tools' block writes it (<svg class="pic" viewBox … preserveAspectRatio …>), cut
export const small = svg => thinned(svg.replace(/^<svg class="pic" viewBox="[^"]*" preserveAspectRatio="[^"]*"/, `<svg class="pic" viewBox="${VIEW}"`))

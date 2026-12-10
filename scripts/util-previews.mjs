// The home's pictures. The tools': home/pictures/panel.js draws them (each a device, one size for all: its box and its
// SVG, by the tool's slug), home/pictures/panel.css inks them; the set's name is written on the block (data-pics) and
// its stylesheet linked in the head. And every picture the page asks for by its key in a block that names its set:
// the hidden plugins' and applications' (app.js). (The suggested edits' drawings and usage's ways' signs and pictures
// are the workshop's now, .work/pictures/edits.js, .work/home/usage/: the home asks for none of them; usage's marks are
// files, home/ways/)
import shown from '../home/pictures/panel.js'
import hidden from '../home/pictures/app.js'

export const SET = shown.name
// the tools drawn
export const DRAWN = Object.keys(shown.pictures)
// A tool's picture; none for a tool with none drawn. Where its figure begins past the field's left edge, how far, in
// the drawing's units (--lead: where a device is shown with its figure on an edge, home/index.css takes it back)
export const preview = slug => shown.pictures[slug] && `<svg class="pic" viewBox="${shown.pictures[slug].viewBox}" preserveAspectRatio="xMidYMax slice"${shown.pictures[slug].lead ? ` style="--lead: ${shown.pictures[slug].lead}"` : ''} aria-hidden="true">${shown.pictures[slug].svg}</svg>`

// The sets a block names (data-pics), each its pictures by key: a key is a set's own, so the same key in two sets is
// two pictures (denoise: a tool's, a plugin's)
const SETS = {
  [shown.name]: shown.pictures,
  [hidden.name]: hidden.pictures
}
const picture = (set, key) => SETS[set]?.[key]

// (where the element opened at `at` closes: its tag counted in and out from there)
const closing = (html, at, tag) => {
  const tags = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'g')
  tags.lastIndex = at
  for (let depth = 0, m; (m = tags.exec(html));) if ((depth += m[1] ? -1 : 1) === 0) return m.index + m[0].length
  throw Error(`<${tag}> at ${at} never closes`)
}
// A page with every picture it asks for drawn in: an <svg> with a data-pic, its class its own (a picture, a knob, a
// field), filled with the drawing of that key in the set of the innermost block round it that names one, its viewBox
// that drawing's, its other attributes as written; so drawn again it is the same. An ask out of any such block, or of
// a key its set has not drawn, is an error, not a picture left out. What is in a comment is not asked for
export function draw(html, f = 'index.html') {
  const bare = html.replace(/<!--[\s\S]*?-->/g, c => ' '.repeat(c.length))
  const blocks = [...bare.matchAll(/<([a-z][\w-]*)\b[^>]*\sdata-pics="([\w-]+)"[^>]*>/g)].map(m => ({ set: m[2], from: m.index, to: closing(bare, m.index, m[1]) }))
  const unset = s => s.replace(/\sviewBox="[^"]*"/, '')
  let out = '', was = 0
  for (const m of bare.matchAll(/<svg\b([^>]*?)\sdata-pic="([\w-]+)"([^>]*)>/g)) {
    if (m.index < was) continue
    const [, before, key, after] = m, block = blocks.filter(b => b.from < m.index && m.index < b.to).at(-1)
    if (!block) throw Error(`${f}: a picture asked for out of a block that names its set (data-pics): ${key}`)
    const pic = picture(block.set, key)
    if (!pic) throw Error(`${f}: a picture asked for that "${block.set}" has not drawn: ${key}`)
    out += html.slice(was, m.index) + `<svg${unset(before)} data-pic="${key}" viewBox="${pic.viewBox}"${unset(after)}>${pic.svg}</svg>`
    was = closing(bare, m.index, 'svg')
  }
  return out + html.slice(was)
}

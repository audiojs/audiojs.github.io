// A variant shown: other words said, or a layout: the block's attribute, its stylesheet first; the one written into
// the page has neither. What draws itself to its box's size (the road's stripe, an embedded playground) is told the
// boxes have changed. A form of the page's own lengths (the root's: the frame, the dark at the sheet's sides) changes
// what an embedded playground read once, as its frame was made (its insets, index.html): a playground whose frame is
// made, or on its way in, is made again once it is in, its frame out and in again, so it reads them anew
// (repl/embed.js: the element's frame, the message it waits for and its load, the element's own)
async function again(repl) {
  if (!repl.frame) return
  if (!repl.frame.isConnected) await new Promise(done => new MutationObserver((_, o) => { if (!repl.frame.isConnected) return; o.disconnect(); done() }).observe(repl, { childList: true }))
  repl.frame.remove()
  Object.assign(repl, { frame: null, heard: false })
  delete repl.dataset.ready
  repl.load()
}
async function show(part, name, first) {
  if (part.querySelector(':scope > template[data-variant]')) say(part, name, first)
  else if (name !== first) await sheet(`/home/variants/${part.id}-${name}.css`)
  if (name === first) delete part.dataset.variant
  else part.dataset.variant = name
  if (part === document.documentElement) await Promise.all([...document.querySelectorAll('audio-repl')].map(again))
  dispatchEvent(new Event('resize'))
}
  // (at the sheet's right edge, its section's; a heading's after it, so its words alone name it; the page's in its body)
  if (/^H[1-6]$/.test(part.tagName)) part.after(notch)
  else (part === document.documentElement ? document.body : part).append(notch)

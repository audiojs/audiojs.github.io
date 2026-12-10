// The sentence's words as actions on the opening's editor, as home/index.js had them from 26 Nov to 1 Dec 2026 (the
// owner, 1 Dec: "I don't think we need actions by clicking on them, I would just keep tooltips"). To have them back:
// this block after the cards' in home/index.js ($ and make are that file's own); measure.js beside it as
// home/measure.js and measure.css into home/index.css, with the chart's mark's rules taking the sheet too
// (:is(.compare, .measure) .m where they say .compare .m); and in index.html each word of #slogan .lead a link again,
// class ticked, with what a press does:
//   decode   href="/package/decode/"              data-act="open"
//   analyze  href="/package/?tag=analysis"        data-act="measure"
//   edit     href="/package/audio/"               data-apply="shrink(0.15)"
//   play     href="/package/speaker/"             data-act="play"
//   process  href="/package/?tag=effects"         data-apply="stretch(1.25) pitch(-3)"
//   master   href="/package/audio/#master-deliver" data-apply="master(await audio('/samples/speech/gettysburg-address.mp3'))"
//   restore  href="/package/?tag=repair"          data-apply="enhance()"
//   deslop   href="/lab/deslop/"                  data-apply="deslop()"
//   more     href="/package/"                     (a link alone)
// as index.html has them at d4b91b4.
// The sentence's words act on the opening's editor (the owner, 26 Nov: "these better be demo ops for the hero, rather
// than links outside"; then: "Mastering, restoration, deslop should not open cases - they should apply macros on the
// current selected file - otherwise it's detrimental for the user to lose his file"): a word pressed does what it
// names to the sound that is open, whatever it is. Decode opens a file of the reader's own; play plays, or stops; a
// word with calls (data-apply, each as the ops write one) has them written into the editor's script, after what is
// on its sound already, one step of its history; analyze measures the sound and shows it all on a sheet over the page
// (home/measure.js, loaded at the press; "The analyze doesn't display info modal - why? I think it would be meaningful
// to show exhaustive info, no? Like table etc."), where the editor can measure (its measure(): live once audiojs/audio
// has deployed it). A word with none, and every word where the editor is not there (no script, the element not
// defined), is the link it is written as; so is a press with a key held (a new tab)
{ const sound = $('#sound'), lead = $('#slogan .lead')
  // (the calls of a word: parted at the spaces outside any bracket or quote)
  const calls = text => { const out = ['']; let depth = 0, quote = ''
    for (const ch of text) {
      if (quote) { if (ch === quote) quote = '' } else if (ch === "'" || ch === '"') quote = ch
      else if (ch === '(') depth++
      else if (ch === ')') depth--
      if (ch === ' ' && !depth && !quote) out.push(''); else out[out.length - 1] += ch
    }
    return out.filter(Boolean) }
  const picker = make('input', { type: 'file', accept: 'audio/*,video/*', hidden: true, ariaLabel: 'A sound to open in the editor' })
  picker.onchange = () => { if (picker.files[0]) sound.open(picker.files[0]); picker.value = '' }
  lead?.addEventListener('click', e => {
    const a = e.target.closest('a[data-apply], a[data-act]')
    if (!a || !sound || !customElements.get('audio-repl') || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (a.dataset.act === 'measure' && typeof sound.measure !== 'function') return
    e.preventDefault()
    if (a.dataset.act === 'measure') return import('/home/measure.js').then(m => m.measure(sound))
    if (a.dataset.act === 'play') return sound.toggle()
    if (a.dataset.act === 'open') return (picker.isConnected || document.body.append(picker), picker.click())
    // (written into the script, after what is on the sound and before where it is saved: the editor's own way of an
    // edit from the page, edit(), takes only the edits of its list, and master and deslop are not on it)
    // (an op renamed in audiojs/audio and not yet live there is written by the name the live editor knows: enhance was
    // auto till 28 Nov, and the editor that knows the new name is the one that came with measure(); auto stays an alias
    // in the library till audio 3, so this line goes with it)
    const known = call => typeof sound.measure === 'function' ? call : call.replace(/^enhance\(/, 'auto(')
    const code = sound.code.replace(/\s+$/, ''), at = code.search(/\n[ \t]*\.save\([^\n]*$/), made = calls(a.dataset.apply).map(c => `\n  .${known(c)}`).join('')
    sound.code = at < 0 ? code + made : code.slice(0, at) + made + code.slice(at)
  })
}


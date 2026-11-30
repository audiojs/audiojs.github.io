// The prototype's one key, at the window's foot: its two versions (the owner, 24 Nov: "Can we try only these two
// versions - either full dark or altering white/dark?"). They are the site's two grounds: a press keeps the choice in
// the browser, where every page's head reads it before anything is drawn (scripts/bar.mjs READS), and loads the page
// anew on it, an address that names a ground giving way to the choice. None on a phone, as the home's keys
const now = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
const key = Object.assign(document.createElement('div'), { className: 'themes', role: 'group', ariaLabel: 'The page’s version' })
key.append(...[['dark', 'dark'], ['light', 'alternating']].map(([ground, says]) => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: says, ariaPressed: String(ground === now) })
  b.onclick = () => {
    try { localStorage.setItem('audiojs-theme', ground) } catch {}
    const to = new URL(location); to.searchParams.delete('theme'); location.replace(to)
  }
  return b
}))
const keys = Object.assign(document.createElement('div'), { className: 'keys' })
keys.append(key)
document.body.append(keys)

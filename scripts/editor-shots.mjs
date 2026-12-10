// The editor's pictures on its own page (/editor/: index.html #editor, scripts/section-pages.mjs), taken off the editor
// itself, never drawn by hand, so a change of the editor is a run of this away.
//   home/editor/web.mp4, web.webm, web.webp   the editor at its own address, in use: a recording of the page itself,
//       a pointer drawn over it, going through its menus (the owner, 1 Dec: "Web editor - we need better demo...
//       maybe idk... an animation or something. Actual UI"; three still pictures of its views, a lane each, till
//       then: .work/home/editor/lanes/). What it does is STORY below: the recording trimmed and normalized from the
//       Process menu, its spectrogram from the View menu, a lowpass, then played. The page's own frames, as the
//       browser hands them (the DevTools screencast, at two device pixels a pixel), set to their own times and
//       encoded by ffmpeg, which this step needs on the PATH: H.264 for every browser, VP9 beside it; the poster the
//       page at rest before the first press. The editor in its dark wrap (?wrap=dark): the page all dark, as the
//       home's part it is shown in.
//   home/editor/desktop.webp                  the editor as the Mac app lays it (/audio/app/?desktop: no bar of
//       its own, the app's menus being the Mac's), its script beside its picture: the page in Chromium, not the app's
//       own window, which is WebKit's; the window round it on the home is drawn (home/index.css)
// The recording: the Largo of Chopin's Cello Sonata in G minor, Christopher Harding and Yeonjin Kim, Musopen, CC0
// (samples/README.md); said under the pictures on the home.
// Run by hand, `npm run shots`, the dev server up (npm run dev: the editor is audiojs/audio's, the checkout beside
// this one): not in npm run build, which needs no server. Twice the size they are shown at, at their widest.
import { writeFileSync, mkdirSync, mkdtempSync, rmSync, statSync } from 'fs'
import { deflateRawSync } from 'zlib'
import { execFileSync } from 'child_process'
import { tmpdir } from 'os'
import { join } from 'path'
import { chromium } from 'playwright'
import { ROOT } from './page-helpers.mjs'

const BASE = process.env.BASE ?? 'http://localhost:8123', OUT = `${ROOT}home/editor`
// (the recording, by its path under samples/; the script the desktop's picture shows, its edits the README's own)
export const SOUND = 'music/classical/cello-sonata-largo.mp3'
const SCRIPT = `audio('/samples/${SOUND}')\n  .trim()\n  .highpass(40)\n  .normalize('streaming')\n  .fade(0.2, 1.5)\n  .save('largo.flac')`
// (the recorded window: as narrow as the editor keeps its whole menu bar, a little over 720 px, so its words are read
// where the recording stands in half the page (the owner, 2 Dec: "web and desktop should not get wider than the half
// of the screen"; 896 by 504 over three of the page's four columns till then); what the session does, a press each: a
// menu, the submenu under it or none, the row)
export const WINDOW = { width: 736, height: 460 }
export const STORY = [['Process', 'Silence', 'Trim'], ['Process', 'Level', 'Normalize'], ['View', null, 'Spectrogram'], ['Process', 'Filter', 'Lowpass']]
const pack = code => deflateRawSync(Buffer.from(code)).toString('base64url')

const browser = await chromium.launch()
// (a PNG as WebP, by a page's own canvas: no encoder among this repo's packages)
const webp = async (png, quality) => { const page = await browser.newPage()
  const url = await page.evaluate(async ([src, q]) => { const img = Object.assign(new Image(), { src }); await img.decode()
    const c = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight }); c.getContext('2d').drawImage(img, 0, 0); return c.toDataURL('image/webp', q) }, [`data:image/png;base64,${png.toString('base64')}`, quality])
  await page.close(); return Buffer.from(url.split(',')[1], 'base64') }
const said = (name, bytes) => console.log(`shots: ${name} ${(bytes / 1024).toFixed(0)} KB`)
const save = async (name, png, quality = .9) => { const bytes = await webp(png, quality); writeFileSync(`${OUT}/${name}.webp`, bytes); said(`${name}.webp`, bytes.length) }
// (the editor at rest on its sound: a while given)
const settled = page => page.waitForTimeout(8000)

mkdirSync(OUT, { recursive: true })
{ const context = await browser.newContext({ viewport: { width: 736, height: 414 }, deviceScaleFactor: 2, colorScheme: 'dark' })
  // (its script's panel open, as a browser that kept it so would open it)
  await context.addInitScript(() => { try { localStorage.setItem('audio-repl', JSON.stringify({ side: 'code' })) } catch {} })
  const page = await context.newPage()
  await page.goto(`${BASE}/audio/app/?desktop#code=${pack(SCRIPT)}`, { waitUntil: 'load' })
  await settled(page)
  await save('desktop', await page.screenshot(), .86)
  await context.close() }

// The editor in use, recorded. The pointer is drawn into the page (a headless browser draws none), following the
// mouse the session moves; every move a glide, every press where a hand would make it
{ try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }) } catch { throw Error('editor-shots: the recording is encoded by ffmpeg, which is not on the PATH') }
  const context = await browser.newContext({ viewport: WINDOW, deviceScaleFactor: 2, colorScheme: 'dark' })
  await context.addInitScript(() => { try { if (!localStorage.getItem('audio-repl')) localStorage.setItem('audio-repl', JSON.stringify({ edits: 'chain' })) } catch {}
    addEventListener('DOMContentLoaded', () => { const k = document.createElement('div')
      k.innerHTML = '<svg width="18" height="22" viewBox="0 0 18 22"><path d="M2 1.5v17l4.6-4.3 2.9 6.5 2.6-1.2-2.9-6.4h6.3z" fill="#fff" stroke="#111" stroke-width="1.2" stroke-linejoin="round"/></svg>'
      k.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;translate:var(--x,120px) var(--y,300px);margin:-2px 0 0 -2px'
      document.documentElement.append(k)
      addEventListener('mousemove', e => { k.style.setProperty('--x', e.clientX + 'px'); k.style.setProperty('--y', e.clientY + 'px') }, true) }) })
  const page = await context.newPage()
  await page.goto(`${BASE}/audio/app/?wrap=dark#code=${pack(`audio('/samples/${SOUND}')`)}`, { waitUntil: 'load' })
  await settled(page)
  await page.mouse.move(120, 300); await page.waitForTimeout(300)
  await save('web', await page.screenshot(), .86)
  const frames = [], cdp = await context.newCDPSession(page)
  cdp.on('Page.screencastFrame', f => { frames.push({ data: f.data, at: f.metadata.timestamp }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, everyNthFrame: 1 })
  const glide = async (to, rest = 420) => { const box = await to.boundingBox(); if (!box) throw Error('editor-shots: a part of the editor the session presses is not there: its menus changed')
    await page.mouse.move(box.x + Math.min(box.width / 2, 44), box.y + box.height / 2, { steps: 22 }); await page.waitForTimeout(rest) }
  const press = async () => { await page.mouse.down(); await page.waitForTimeout(60); await page.mouse.up() }
  await page.waitForTimeout(700)
  for (const [menu, sub, row] of STORY) {
    await glide(page.locator('.menubar-item', { hasText: menu }), 220); await press(); await page.waitForTimeout(320)
    if (sub) await glide(page.getByRole('menuitem', { name: `${sub} ›`, exact: true }), 380)
    await glide(sub ? page.locator(`[role="menu"][aria-label="${sub}"] .menu-row`, { hasText: row }).first() : page.locator('.menu-row', { hasText: row }).first(), 380); await press()
    await page.waitForTimeout(1300) }
  // (played: the caret runs, the clock counts; stopped again, so the last frame is at rest)
  await glide(page.locator('button.play'), 300); await press(); await page.waitForTimeout(2600); await press(); await page.waitForTimeout(900)
  await cdp.send('Page.stopScreencast')
  const made = await page.evaluate(() => JSON.parse(localStorage.getItem('audio-repl')).docs[0].code)
  await context.close()
  if (frames.length < 60) throw Error(`editor-shots: ${frames.length} frames of the session, too few: the screencast gave none`)
  // (each frame for as long as it stood, by the browser's own times; the last a moment more)
  const dir = mkdtempSync(join(tmpdir(), 'editor-shots-'))
  try { const list = ['ffconcat version 1.0']
    frames.forEach((f, i) => { const name = `f-${String(i).padStart(5, '0')}.jpg`; writeFileSync(join(dir, name), Buffer.from(f.data, 'base64')); list.push(`file '${name}'`, `duration ${(i < frames.length - 1 ? Math.max(.001, frames[i + 1].at - f.at) : 1).toFixed(4)}`) })
    list.push(`file 'f-${String(frames.length - 1).padStart(5, '0')}.jpg'`); writeFileSync(join(dir, 'list.txt'), list.join('\n'))
    // (the frames are JPEGs, full range: set to video's own range and said so, so black is black in every player)
    const from = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), '-an', '-vf', `fps=30,scale=${2 * WINDOW.width}:${2 * WINDOW.height}:flags=lanczos:in_range=pc:out_range=tv,format=yuv420p`, '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709']
    execFileSync('ffmpeg', [...from, '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-movflags', '+faststart', `${OUT}/web.mp4`])
    execFileSync('ffmpeg', [...from, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '38', '-row-mt', '1', `${OUT}/web.webm`])
  } finally { rmSync(dir, { recursive: true, force: true }) }
  for (const name of ['web.mp4', 'web.webm']) said(name, statSync(`${OUT}/${name}`).size)
  console.log(`shots: the session, ${frames.length} frames over ${(frames.at(-1).at - frames[0].at).toFixed(1)} s; the script it left: ${made.replace(/\s+/g, ' ')}`) }
await browser.close()

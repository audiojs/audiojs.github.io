# The tools' marks

The marks of the tools the home's comparison chart sets beside audio, one before each tool's name in its column's head
(`scripts/compare-page.mjs` writes them in; `home/index.css` sets them in the sheet's greys, and in their own colours
while a tool's name is pointed at). Each is its owner's, shown only to name the tool; the chart says so under it.
Taken from the tool's own site, or its project's page or repository, on 17 November 2026; kept here so the page asks
no other site for an image. Any owner who wants theirs removed: it is removed on request.

A file is named by the slug of the tool's name as the chart has it (`Web Audio` is `web-audio`), `.svg` or `.png`,
32 to 64 px. A tool with no file has its name alone.

| File | Tool | What it is | Taken from | Terms read for the mark |
|---|---|---|---|---|
| `ffmpeg.png` (1.0 KB, 64 px) | FFmpeg | its favicon, the 64 px image in it | https://ffmpeg.org/favicon.ico | "FFmpeg is a trademark of Fabrice Bellard, originator of the FFmpeg project." (https://ffmpeg.org/legal.html) |
| `librosa.svg` (4.4 KB) | librosa | its logo's mark, the flower, the word `librosa` cut away | https://librosa.org/doc/latest/_static/librosa_logo_text.svg (the same file as its repository's `docs/img/librosa_logo_text.svg`) | none read for the mark; the repository is under the ISC License, "Copyright (c) 2013--2026, librosa development team." |
| `pedalboard.png` (2.2 KB, 64 px) | Pedalboard | its logo, the one its documentation shows | https://spotify.github.io/pedalboard/_static/pedalboard_logo_small.png | none read for the mark; "pedalboard is Copyright 2021-2026 Spotify AB. pedalboard is licensed under the GNU General Public License v3." (https://spotify.github.io/pedalboard/license.html) |
| `audacity.svg` (0.7 KB) | Audacity | its favicon | https://www.audacityteam.org/favicon.svg | none read (its legal pages say nothing of marks); its footer: "Audacity Copyright © \| Muse Group & contributors." |
| `scipy.svg` (2.2 KB) | SciPy | its logo | https://scipy.org/images/logo.svg | "We would like to make it easy for you to include the SciPy project identity in your next academic paper, course materials, or presentation. You will find a high-resolution version of the SciPy logo here." (https://scipy.org/press-kit/) |
| `soxr.png` (0.5 KB, 48 px) | SoXR | its project's icon, as fetched | https://a.fsdn.com/allura/p/soxr/icon?1574766969, the icon of https://sourceforge.net/projects/soxr/ ("The SoX Resampler library") | none read |
| `libsamplerate.png` (1.6 KB, 64 px) | libsamplerate | the rabbit of its site's banner (Secret Rabbit Code), its black ground made transparent | https://libsndfile.github.io/libsamplerate/SRC.png | none read for the mark; "Secret Rabbit Code was relicensed under the 2-clause BSD license." (https://libsndfile.github.io/libsamplerate/license.html) |
| `soundtouch.png` (4.7 KB, 64 px) | SoundTouch | its logo, the picture its page shows | https://www.surina.net/soundtouch/soundtouch.jpg | none read for the mark; "The SoundTouch Library Copyright © Olli Parviainen 2001-2024" (https://www.surina.net/soundtouch/) |

audio's own is the site's mark (`#mark`, in every page's header), not a file here.

## Stand-ins

Four tools show no mark of their own: SoX's site forwards to its SourceForge page, which shows SourceForge's default
project icon; pyloudnorm's address is its GitHub repository, which holds no image; Rubber Band's page shows its name as
a picture of words; Web Audio is an API, and the address the chart links is MDN's, whose favicon is MDN's. Each has a
stand-in, the owner's decision of 17 November 2026.

| File | Tool | What it is | Taken from | Terms read for the mark |
|---|---|---|---|---|
| `sox.svg` (0.2 KB) | SoX | a terminal's prompt and cursor, for a command-line tool; drawn here in the site's line hand (a 32 unit square, line only, round caps), no one else's art | this site | the site's own |
| `pyloudnorm.png` (1.4 KB, 48 px) | pyloudnorm | the Python language's mark, the 48 px image of python.org's favicon, standing in for a library written in Python that has no mark of its own | https://www.python.org/static/favicon.ico | "stating accurately that software is written in the Python programming language, that it is compatible with the Python programming language, or that it contains the Python programming language, is always allowed. In those cases, you may use the word "Python" or the unaltered logos to indicate this, without our prior approval. This is true both for non-commercial and commercial uses." (PSF Trademark Usage Policy, https://www.python.org/psf/trademarks/) |
| `rubber-band.png` (2.2 KB, 64 px) | Rubber Band | its site's favicon, which is its publisher's mark (Breakfast Quay's fried egg), not one of the library's own | https://breakfastquay.com/images/icon-128.png, the icon https://breakfastquay.com/rubberband/ declares | none read |
| `web-audio.svg` (0.7 KB) | Web Audio | the mark of web-audio-api, audiojs's own implementation of the API for Node, standing in for the API the browsers ship; not the browsers' mark, nor the specification's | `assets/logo.svg` of https://github.com/audiojs/web-audio-api, as of its commit e3658f6 | audiojs's own |

The owner allowed W3C's mark for Web Audio first, the specification's publisher's. W3C's terms for its logo rule that
use out: "When used on the web, the logo must be an active link to https://www.w3.org/." "The logo must stand alone:
it cannot be combined with any other design element such as photography, type, borders, nor can it be incorporated
into another logo." "Can I change a W3C logo to fit the look and feel of my site? No."
(https://www.w3.org/policies/logos/). Here the name links to MDN and the mark stands beside it, greyed. So it is
audiojs's own, his other choice.

## Without a mark

None now.

## Adding one

Take the mark from the tool's own site (its favicon or its logo's mark), else from its project's page or repository;
never a host's default icon (GitHub's, PyPI's, Read the Docs', SourceForge's); where it has none, a stand-in only by
the owner's decision, said under Stand-ins. Save it here as `<slug>.svg` or
`<slug>.png`, 64 px at most and a few kilobytes, add its row above, and run `npm run compare`: the script puts every
mark it finds in, and says at its end which tools have none.

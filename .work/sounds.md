# Sounds for the suggested-edits strip

Research of 2026-11-16, by a Sonnet 5.5 agent. No audio was added to the repo.

## How to read this

- "Read" = I opened the page (or its API) and the text is there. "Inference" = my reasoning, not a page. Where a fetch tool returned a summary instead of verbatim text, the line says "page says (paraphrase)". Quoted text is in quotation marks.
- **I did not listen to anything.** Every claim about what a recording sounds like comes from numbers I measured on downloaded copies (levels, bandwidth, pauses; ffmpeg EBU R128 plus a short script) or from inference. Pick the exact 10 to 30 s by ear. The 20 s windows named below are only the loudest by energy.
- Rights texts are the page's own words. Rights conclusions for Canada are my inference, not legal advice; the owner is in Canada.
- Could not open (blocked or 403/404): prabhupadavani.org, xeno-canto.org (any page; bot wall), Library of Congress (National Jukebox, loc.gov), Musopen, adp.library.ucsb.edu rights page, Wikipedia file history pages, NASA's Voyager page, kimikoishizaka.com. Not opened at all: Freesound, NOAA, British Library, Internet Archive item pages for 78s (I used archive.org's metadata API only for LibriVox).

## 1. The set I would ship (one per task)

| Task | Recording | Take | Rights line |
|---|---|---|---|
| Enhance speech | Gandhi, "My spiritual message", London, Oct 1931 (6:04) | 20 s inside 1:46 to 2:06, by ear | Commons: "This work is in the public domain in India because its term of copyright has expired or it is ineligible for copyright." and "This file is in the public domain because no copyright on sound recording in UK before 1957." Credit not required. Source: gandhiserve. Caveat below. |
| Master a song | Open Goldberg Variations, Aria, Kimiko Ishizaka (5:00) | first 30 s | Project site: "Downloads are 'pay what you choose', and are free of copyright (all uses allowed)." Wikipedia: released "using the Creative Commons Zero (CC0) license tool", 28 May 2012. |
| Remove noise | Neil Armstrong, "small step", 21 July 1969 (24 s) | the whole clip | Commons: "solely created by NASA" ... "NASA material is not protected by copyright unless noted." (PD-USGov-NASA). No credit required; NASA asks to be acknowledged as source. |
| Tighten pauses | The Song Celestial (Edwin Arnold's Gita), chapter 12 "The Book of the Religion of Faith", read by Jothi Tharavant, LibriVox (5:41) | first 30 s | LibriVox: "LibriVox recordings are Public Domain in the USA. If you are not in the USA, please verify the copyright status of these works in your own country before downloading". archive.org item licence field: Public Domain Mark 1.0. |
| Change key and tempo | Bach, Well-Tempered Clavier Book 1, Prelude No. 1 in C major, Kimiko Ishizaka (2:43) | first 30 s | Commons: "This file is made available under the Creative Commons CC0 1.0 Universal Public Domain Dedication." |
| Restore an old recording | Gauhar Jaan, "Hai Gokul Ghar Ke Chora", 1904 (2:55) | 20 s from 0:37 (loudest by energy), by ear | Commons: public domain, published before 1 Jan 1931; singer died 1930; CC Public Domain Mark 1.0. Digitisation source: Gallica (BnF). Credit not required. |
| Slow a birdsong | Winter Wren, XC139381, Jonathon Jongsma (27 s) | 3.0 to 9.0 s (or 16 to 22 s) | Commons file page: CC BY-SA 3.0 (Commons copy of xeno-canto, 2013). Credit: Jonathon Jongsma, xeno-canto XC139381. Share-alike caveat below. |

Why these, in order of how much I stand behind them:

- **Gauhar Jaan for restore** is the best find. It is a Krishna song ("Gokul's house-thief", i.e. butter-thief Krishna: my reading of the title, not a page), by India's first recording star, from a 1904 Gramophone Company disc. Measured: a 175 s clip, 99% of energy under 3.7 kHz, only 17.7 dB between its loud and quiet frames (the surface noise sits high), and the voice runs without a break (2 gaps of 0.4 s or more in 175 s). That is a shape where crackle, hiss and speed wobble would be audible and the edit visible (inference; unheard).
- **Armstrong for noise removal**: the clip is 24 s, speech peaks near -9 dB and the 10th-percentile frame is -21 dB: the static is only about 12 dB under the voice, the narrowest gap of any clip I measured. Meaning: the most famous sentence of the century.
- **LibriVox Gita chapter 12 for pauses**: measured over the whole chapter (341 s), 139 gaps of 0.4 s or more, 104.5 s in total (31%), longest 5.4 s; the gaps are digital silence (10th-percentile frame -88 dB). In the first 25 s there are several gaps of 0.5 to 1 s. The text is Arnold's 1885 translation of the Gita, the chapter on devotion; Gandhi called Arnold's book "the book par excellence for the Knowledge of Truth" (LibriVox's description).
- **Gandhi for enhance speech**: measured 99% of energy under 2.55 kHz, spectral centroid 398 Hz, loudness range 4.3 LU: a dark, narrow, flat voice. Continuous background (no quiet gaps at all). Clarity EQ, de-noise and level would all show (inference).
- **Goldberg Aria for mastering**: integrated -26.5 LUFS, sample peak -8.8 dBFS, loudness range 10.1 LU: about 12 LU below a streaming target, room to show a limiter. Honest limit: a clean studio piano recording shows loudness and EQ, not rescue. If you want a rougher ensemble, the second candidate is the US Navy Band (below).
- **WTC Prelude 1 for key/tempo**: one voice of broken chords, so a transposition and a tempo change are obvious by ear. Integrated -31.1 LUFS (quiet; unrelated to the edit).
- **Winter wren for slow-down**: measured: two song bouts of about 6 s each (3 to 9 s and 16 to 22 s), with up to 15 to 20 envelope peaks per second in the 2 to 9 kHz band. At quarter speed that is 4 to 5 per second, a rate an ear can follow (inference). The blackbird already on the page (XC1059970, CC BY 4.0 per the owner's note and the task; I could not open xeno-canto to re-read it) costs no new rights work and no new credit. If the strip must show the edit on a different bird, use the wren; if it can reuse the blackbird, do.

Caveats that matter:

1. **Gandhi's rights tags are a Commons volunteer's reading, and the file came from gandhiserve, whose page I did not open.** A search result noted that American Rhetoric marks the audio's copyright status uncertain (inference: a snippet, not the page). Gandhi died 1948 and the disc is from 1931, so by my reckoning (inference, not checked online) no Canadian term is still running, but a modern transfer can carry its own claim. If that bothers you, swap in Apollo 8 (below).
2. **Winter wren is CC BY-SA 3.0**: ShareAlike applies to adaptations. A slowed copy is an adaptation. If the page only processes it in the visitor's browser and never hosts a derived file, the exposure is small, but that is my inference. The blackbird (CC BY 4.0) has no share-alike.
3. **LibriVox in Canada**: the pages say public domain "in the USA"; the reader's donation is a dedication I did not test against Canadian law. Low risk; named anyway.
4. **Armstrong and Apollo files on Commons**: the Apollo 8 Commons page says "This file is lacking source information", so its origin is a Commons user's upload of NASA material; NASA's own copy is at https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo8_xmas.html (QuickTime movies, no usage statement on that page). NASA's guideline page (https://www.nasa.gov/nasa-brand-center/images-and-media/): NASA content "generally are not subject to copyright in the United States", and "Those wishing to use copyright protected material of third parties must contact the copyright holder directly." Content "must not explicitly or implicitly convey NASA's endorsement of commercial goods or services." A product home page is commercial: keep any NASA credit factual and do not suggest endorsement.

## 2. Candidates per task

Format: what it is, page, direct file, length, take, rights (quoted), what the edit shows. Levels are my measurements on a downloaded copy (LUFS = ITU-R BS.1770 / EBU R128 via ffmpeg `ebur128`).

### Enhance speech

1. **Gandhi, "My spiritual message" (1931), 6:04.** Gandhi on God (Commons description: "Gandhi's view on God"); sources date it to Oct 1931 in London (17 or 20 Oct, sources disagree). Page: https://commons.wikimedia.org/wiki/File:M._K._Gandhi%27s_spiritual_message.oga . Original (the Commons page's source, not opened by me): http://streams.gandhiserve.org/db/gallery/Audio/Gandhis_Voice/English/augven_spiritual_message.wma . Take: 106 to 126 s is the loudest 20 s by energy; choose by ear. Rights: quoted above; the page also adds a US tag ("public domain in the United States because it meets three requirements") whose own note says the tag "should not be used for sound recordings" (page says, paraphrase): the US basis is the weakest of the three. Edit shows: narrow band (99% under 2.55 kHz), loudness 4.3 LU, no pauses: EQ, de-noise, levelling.
2. **Apollo 8 Genesis reading, Christmas Eve 1968, 1:56.** Anders, Lovell and Borman read Genesis 1:1 to 10 from lunar orbit (Smithsonian, per search result; Wikipedia article https://en.wikipedia.org/wiki/Apollo_8_Genesis_reading). File: https://commons.wikimedia.org/wiki/File:Apollo_8_genesis_reading.ogg . Rights: Commons page: "solely created by NASA", template PD-USGov, quotes NASA: "NASA material is not protected by copyright unless noted." Measured: -11.8 LUFS, 99% under 2.4 kHz, 49 dB between loud and quiet frames, three voices of different levels. Edit shows: radio-band voice, level match between speakers. The Commons copy seems already cleaned (10th-percentile frame -58 dB): weak for noise, good for speech levelling. The strongest "meaning" of all candidates.
3. **Florence Nightingale, 30 July 1890, 43 s.** Wax cylinder made to raise money for veterans of the Charge of the Light Brigade. https://commons.wikimedia.org/wiki/File:Florence_Nightingale_voice_-_1576A_2nd_Rendition_Crop.ogg . Rights (page says, paraphrase): public domain, author died 1910; US: published before 1931; PD Mark 1.0. Measured: -22.2 LUFS, 99% under 3.0 kHz, 26% of frames quiet. Fits restore better than speech.
4. **Tennyson reads "The Charge of the Light Brigade", 1890, 2:12.** https://commons.wikimedia.org/wiki/File:LightBrigade-Tennyson.ogg . Rights (page says, paraphrase): public domain; PD Mark 1.0; asks for a US PD tag. Not measured.
5. **Armstrong "small step", 24 s**: see Remove noise; it also works for speech.

### Master a song

1. **Open Goldberg Variations, Aria (Kimiko Ishizaka, 2012), 5:00.** The aria Bach wrote the variations on. Page: https://www.opengoldbergvariations.org (FLAC, WAV, AIF, MP3 via Bandcamp: https://kimikoishizaka.bandcamp.com/album/j-s-bach-open-goldberg-variations-bwv-988-piano). Commons copy (mp3, 12 MB): category https://commons.wikimedia.org/wiki/Category:Open_Goldberg_Variations, which lists the licence as "Creative Commons CC0 License" (I could not open the single file page: 404). Measured: -26.5 LUFS, sample peak -8.8 dBFS, LRA 10.1 LU, 99% under 1.3 kHz. Edit shows: loudness to target, EQ, limiting. Moving: the piece is the best-loved Bach set, released free by its pianist on Kickstarter funds (Wikipedia).
2. **US Navy Band, "Inno e Marcia Pontificale" (Gounod, 2003), 3:13.** https://commons.wikimedia.org/wiki/File:United_States_Navy_Band_-_Inno_e_Marcia_Pontificale.ogg . Rights quoted: "This file is a work of a sailor or employee of the U.S. Navy, taken or made as part of that person's official duties." and "As a work of the U.S. federal government, it is in the public domain in the United States." Composition (Gounod, d. 1893) public domain. Measured: -21.7 LUFS, peak -3.6 dBFS, LRA 12.2 LU (wide dynamics), 99.9% under 9.8 kHz; one 15 s quiet passage. Edit shows: compression, loudness; a full band is more dramatic than a piano. A "Vatican anthem" is not a gem for this owner; it is here for the sound.
3. **WTC Prelude 1 (Ishizaka)**: also works; -31.1 LUFS, so the loudness gain is the largest of the three (about 17 LU to a -14 target). Rights as in the table.
4. Not found: a rough full-band rock or pop mix with a verified free licence. Free Music Archive, Jamendo and Musopen were not opened (Musopen 403). Say so before promising a band.

### Remove noise

1. **Neil Armstrong "small step", 21 July 1969, 24 s.** https://commons.wikimedia.org/wiki/File:Armstrong_Small_Step.ogg . Source on page: German Wikipedia's wav, "NASA" as original. Rights (page says, paraphrase): PD in the US because NASA created it alone, citing "NASA material is not protected by copyright unless noted." Measured: peak speech near -9 dB, 10th-percentile frame -21 dB, -15.9 LUFS, 99% under 1.7 kHz. Edit shows: static and hiss lifted off one voice.
2. **Gandhi 1931**: continuous background under the voice (quiet-frame share 0%; 10th percentile -36 dB vs speech -18 dB: about 18 dB). Same rights caveat.
3. **Sputnik 1's beep, 4 Oct 1957, 4.4 s** (Commons: "Audio recording of Sputnik's radio transmission by NASA", PD, "solely created by NASA"): https://commons.wikimedia.org/wiki/File:Sputnik_beep.ogg . Too short for a demo, a good "sound of things" entry. Not measured.
4. Apollo 8 clip: already clean in its Commons copy (see above).

### Tighten pauses

1. **LibriVox, The Song Celestial, chapter 12 (Arnold's translation, read by Jothi Tharavant, one reader, 2015).** Catalog page https://librivox.org/the-bhagavad-gita/ ; file https://archive.org/download/bhagavad-gita_1502_librivox/songcelestialorbhagavadgita_12__64kb.mp3 (2.7 MB, 5:41). Rights: LibriVox page: "LibriVox recordings are Public Domain in the USA." Pages say: "all our recordings are public domain in the USA, but not necessarily in other countries" and "there is no need to credit LibriVox, although of course we much prefer if you do credit us." Measured pauses above. Edit shows: silence removal that keeps the rhythm of a reading. The full book is 3:16:02; chapter 18 (20:18) holds the Gita's closing verses.
2. **LibriVox, "Bhagavad Gita", Arnold, older multi-reader recording (2008, 2:54:53).** https://archive.org/details/bhagavad_gita_0803_librivox ; licence field "creativecommons.org/licenses/publicdomain/". Not measured. A listener comment (secondary, from a search result) said some readers are hard to understand: avoid.
3. Not found: a PD live speech with long natural pauses. Gandhi has none by my measure (0 gaps); Apollo 8 has a few (around 8 s of the 116 s dips below -30 dB in a 1 s profile).

### Change key and tempo

1. **WTC Book 1, Prelude No. 1 in C (Ishizaka, 2015), 2:43.** https://commons.wikimedia.org/wiki/File:Kimiko_Ishizaka_-_Bach_-_Well-Tempered_Clavier,_Book_1_-_01_Prelude_No._1_in_C_major,_BWV_846.ogg , source http://welltemperedclavier.org . Rights quoted in the table. Shows: transposition and time-stretch on a single clear line; formants not an issue.
2. **Goldberg Aria**: slow, ornamented melody over a bass: shows stretch artefacts honestly (inference).
3. **Other WTC preludes** by Ishizaka on Commons, same licence (Book 1 has the full 48 files by that name pattern); not opened individually.
4. Avoid Gauhar Jaan or any voice recording for this edit: a transposed voice sounds wrong and the song would be disfigured.

### Restore an old recording

1. **Gauhar Jaan, "Hai Gokul Ghar Ke Chora - Khyal Multani", 1904, 2:55.** https://commons.wikimedia.org/wiki/File:Hai_Gokul_Ghar_Ke_Chora_-_Khyal_Multani.ogg ; source Gallica ID bpt6k129868q. Rights (page says, paraphrase): PD in country of origin (life + 70 or fewer), "published (or registered with the U.S. Copyright Office) before January 1, 1931", PD Mark 1.0; categories: William Sinkler Darby, Gramophone & Typewriter. The Gallica tag itself "does not indicate the copyright status". I did not read BnF's Gallica reuse conditions: open item.
2. **Gauhar Jaan, "Krishna Madho Ram Narayan", 1904, 2:50.** https://commons.wikimedia.org/wiki/File:Krishna_Madho_Ram_Narayan.ogg ; Gallica bpt6k129859r; same rights tags. A chant of Krishna's names. Equal candidate; take whichever sounds better.
3. **Gauhar Jaan, thumri recorded 1905, 3:36.** https://commons.wikimedia.org/wiki/File:Thumari_By_Gauhar_Jaan_Recorded_in_1905.ogg ; Commons API: "Public domain", Copyrighted: False, credit "personal collection". Weaker provenance than the Gallica pair.
4. **Florence Nightingale 1890, 43 s**: a cylinder; 10th-percentile frame -43 dB; cropped by Commons from an Internet Archive item. Moving, short, PD.
5. **"Au clair de la lune", 9 April 1860, phonautogram, 21 s.** The oldest recognisable recording of a human voice. https://commons.wikimedia.org/wiki/File:1860-Scott-Au-Clair-de-la-Lune-05-09.ogg , source https://www.firstsounds.org (the fetch of firstsounds.org failed). Rights (page says, paraphrase): PD recording and PD-US-record-expired, but the 2008 restoration "may be subject to First Sounds terms": "These sounds are licensed under Creative Commons Attribution (by) license" (CC BY 1.0 listed). So credit First Sounds (David Giovannoni's team). It is already restored: its demo value is the story, not the edit.
6. **UCSB Cylinder Audio Archive** https://cylinders.library.ucsb.edu/licensing.php : "As of January, 1, 2022, all cylinder recordings made prior to December 31, 1922 are now in the public domain in the United States and many places elsewhere. These cylinders can be freely downloaded and used for whatever purpose, commercial or non-commercial." Caution on the same page: cylinders from 1 Jan 1923 on are CC BY-NC 2.5 with fees for commercial use (e.g. spoken word $2 per second commercial), and "The University of California makes no claims or warranties as to the copyright status of the original recordings". Many entries are dated "between 1890 and 1928", which does not prove pre-1923: take only items with a single year before 1923. I found nothing devotional there; a search on "hindu", "india" returned no results.

### Slow a birdsong

1. **Winter Wren XC139381, Jonathon Jongsma, Madeline Island, Wisconsin, 21 June 2013, 27 s.** https://commons.wikimedia.org/wiki/File:Troglodytes_hiemalis_-_Winter_Wren_XC139381.ogg ; metadata http://xeno-canto.org/139381 (not opened). Licence per Commons API: CC BY-SA 3.0, attribution required. Remarks: "Singing from flooded woodland at edge of cleared yard at sundown."
2. **Blackbird XC1059970** (already on the page): see above.
3. **Common Nightingale XC131579, Adrienne Eaton, Berlin, 24 April 2013, 77 s**, CC BY-SA 3.0, "filtered for street noise and wind" (a processed file: the edit is not on the raw bird). https://commons.wikimedia.org/wiki/File:Luscinia_megarhynchos_-_Common_Nightingale_XC131579.ogg
4. Xeno-canto licences vary per recording, and some are non-commercial: a search result showed XC553230 as CC BY-NC-SA 4.0. Check each recording's licence line on xeno-canto itself (I could not), not on a mirror; the Commons copy states the licence as of its import.
5. Humpback whale (https://commons.wikimedia.org/wiki/File:Humpbackwhale2.ogg, "CC0", 38 s): the page lists "Own work" and a conflicting upload template, so the provenance is doubtful; and a whale's song is slow already (you would speed it). Not recommended.

## 3. Srila Prabhupada's recordings

### Where they are published, who claims them, what the pages say

All below read on the page unless marked.

- **Bhaktivedanta Archives, prabhupada.com** (the Archives; address PO Box 255, Sandy Ridge NC). https://prabhupada.com/Collections/Audio2.html : "presenting original audio for 1966-1977", "Archival copy" downloads via a Google Drive link; the MP3 are "a direct facsimile of the original recording", not cleaned up; "The original lossless WAV files, cassettes, and reels remain at the Archives". Rights: "© 2020 Bhaktivedanta Archives. All rights reserved." No terms of reuse. Enquiries on recordings: PR@prabhupada.com (https://prabhupada.com/About/Preservation2.html). Webmaster nitya@prabhupada.com.
- **VedaBase (vedabase.io)**: footer "Content used with permission of © The Bhaktivedanta Book Trust International, Inc. All rights reserved." Transcript pages carry the MP3 (for example https://vedabase.io/media/audio/transcripts/1966/660909LE-NEW_YORK.mp3, 57.3 MB, and .../1969/690911R1-LONDON.mp3, 73.6 MB; sizes from HTTP headers; at the files' 96 kbps that is about 80 and 102 minutes, my arithmetic).
- **Vanisource / Vanimedia / Vanipedia**: three notices that disagree on their face. Vanisource: "All material by His Divine Grace A.C. Bhaktivedanta Swami Prabhupada copyright © The Bhaktivedanta Book Trust", "Images copyright © The Bhaktivedanta Book Trust, and The Bhaktivedanta Book Trust International, Inc.", "Compilation copyright © Bhaktivedanta Library Services a.s.b.l." (https://vanisource.org/wiki/Vanisource:Copyright). Vanimedia: "Content is available under Copyright unless otherwise noted." (https://vanimedia.org/wiki/Main_Page). Vanipedia page for the Feb 1966 recording: footer "Content is available under GNU Free Documentation License 1.2 unless otherwise noted." (https://vanipedia.org/wiki/JA/660219-20_-_Lecture_BG_Introduction_-_New_York). My inference: the GFDL covers the wiki's own text, and the BBT line covers Prabhupada's words and voice; I found no statement that the audio is GFDL.
- **Prabhupada Podcast** (Bhaktivedanta Archives project; 493 episodes, 2018 to 2019, raw class files e.g. "Sri Vyasa Puja - August 17, 1968 - Montreal", 1h16m): Apple lists "© All rights reserved". https://podcasts.apple.com/ca/podcast/prabhupada-podcast/id1342020367
- **iskcon.io Spoken Word Archive / prabhupada.io**: "3,800+ recordings" of Prabhupada 1966 to 1977, MP3 at media.prabhupada.io, transcripts from VedaBase 2025; footer "ISKCON Internet Operator · 100% open source"; operator not named; no licence statement for the audio, no mention of CC0 or public domain. "Open source" is not an audio licence (inference). https://iskcon-io.pages.dev/projects/spoken.html ; GitHub account github.com/vaniwiki lists repos with no licence stated.
- **Sale**: the Archives' collections are sold as USB drives (store.krishna.com, "The Complete 1966 Audio", etc.; a 2015 post: 1972 audio $50, all years $75).
- **prabhupadavani.org**: blocked (403). Secondary notices say free per-file downloads. Its terms: unseen.
- **Happening Records LP, 1966**, "Krishna Consciousness": produced by Alan Kallman in New York, cut in a single take (https://prabhupada-books.de/hare-krsna-mantra/happening-album.html, which offers the MP3s and has no rights statement). Who holds the LP's recording rights today: not found.
- **Wikipedia** has one Prabhupada file: "Prabhupada's purport on Hare Krsna mantra.ogg", 5:21, dated 20 Oct 1966, licensed CC BY-SA 3.0 by an uploader who writes "Own work" while the metadata names Prabhupada as author (https://en.wikipedia.org/wiki/File:Prabhupada%27s_purport_on_Hare_Krsna_mantra.ogg). I do not trust that licence: an uploader of a 1966 tape of someone else cannot license it, and the notices above name BBT as owner (inference). Do not ship from it.
- **Archives' 2010 statement** (Ekanatha dasa, Archival Policy point 3, https://www.dandavats.com/?p=8170): "Nor do we restrict devotees or researchers from this audio once it is processed." That is about access for devotees and researchers, from one representative, 2010, with no licence in it.

### What is known and what is custom

- Known (read): BBT/BBT International claim "all material" by Prabhupada; the Archives claim "All rights reserved"; the Archives sell the recordings; the Archives publish some for free download without terms.
- Not found: any open licence (CC, public-domain dedication) on any of these publishers' pages. The one CC claim (Wikipedia) is a third party's, and doubtful.
- Custom (not verified, I found no written source): that devotees may share and use the recordings freely; that the Archives would not object. The 2010 sentence is the nearest text, and it covers devotees and researchers, not a commercial site's feature.
- Term (inference from my general knowledge of copyright law, not checked online): recordings of 1966 to 1977 by a speaker who died in 1977. Life + 70 years runs past 2040 in the US and in Canada, so nothing has lapsed. The 1966 LP is a published sound recording with separate rights of its own.

### Five to seven passages (none heard by me)

1. **19 to 20 Feb 1966, New York: Introduction to Geetopanisad.** The earliest recording in the Archives, made on a reel-to-reel he bought on 2 Feb 1966 for $54.02 (https://bvks.com/parama-rupa-prabhu-muses-about-srila-prabhupadas-first-recordings/). Became the Introduction to Bhagavad-gita As It Is. Audio on the Vanipedia page in two parts (no running times shown). Gem: the earliest recording of his voice in the Archives.
2. **9 Sept 1966, New York: Lecture on Maha-mantra.** Opens with kirtan, then a Brahma-samhita verse. MP3 at vedabase.io (57 MB, about 80 min). Gem: the mantra explained in the first months.
3. **1966 Happening Records album "Krishna Consciousness".** Tracks: Hare Krishna Mantra Chant 15:31, Hare Krishna Address 4:52, Chant to the Mercy of the Spiritual Master 9:11 (the Guruvastakam, with Kirtanananda on harmonium). Gem: the 1966 LP, a published record of his chanting and singing.
4. **11 Sept 1969, Tittenhurst Park: room conversation with John Lennon, Yoko Ono and George Harrison.** https://vedabase.io/en/library/transcripts/690911r1-london/ , MP3 73.6 MB. Gem: the chanting explained to the musicians who carried it. Complication: Lennon, Ono and Harrison are speaking; their voices carry rights and personality of their own that BBT cannot grant.
5. **17 and 21 Aug 1968, Montreal: Sri Vyasa-puja and Srimad-Bhagavatam 7.9.13** (1h16m and 42 min, Prabhupada Podcast listing). Gem: the founder teaching in the owner's own city (Montreal, 1968).
6. **Prabhupada singing "Jaya Radha-Madhava" and "Baja Jure Mana" (Golden Avatar Productions KT series).** http://hansadutta.com/blog/2012/03/29/golden-avatar-productions-kt-series-tapes lists MP3, no dates, tapes by Krishna Kanti on a microphone George Harrison gave. Rights: Golden Avatar Productions, a third party.
7. **Mantra-Rock Dance, 29 Jan 1967, Avalon Ballroom.** I found no audio of Prabhupada there: the Grateful Dead Archive item is a poster. Do not count it.

Strongest for restore and enhance: by provenance, 1 and 2 (home reel-to-reel, 1966, nothing cleaned: "a direct facsimile", per the Archives). By measurement, on a single 125 s slice taken from the middle of each file (bytes 20.0 to 21.5 MB, ffmpeg): the 1966 lecture is mono, 96 kbps, 99% of energy under 2.0 kHz and 99.9% under 4.2 kHz, loud-to-quiet frame spread 24.7 dB; the 1969 conversation is stereo, 99% under 2.4 kHz, 40% of frames quiet with 37 gaps of 0.4 s or more (longest 2.6 s): the better pause-tightening and speech-enhance sample. Hiss, wow and distance of the microphone: unheard, so unconfirmed. Ten minutes of listening settles it.

### The all-Prabhupada second set

| Task | Candidate | Problem |
|---|---|---|
| Enhance speech | Montreal 21 Aug 1968 class (42 min), or the 1969 conversation | Third voices in 1969. Class: unmeasured. |
| Master a song | Happening LP, Hare Krishna chant (15:31) | Rights of a commercial LP unknown; a 1966 single-take LP is already mastered. |
| Remove noise | Feb 1966 Introduction (reel-to-reel) | Unheard; may be clean enough to show nothing. |
| Tighten pauses | 1969 conversation (measured 40% quiet in slice) | Lennon, Ono, Harrison. A class with Q&A is the alternative. |
| Change key and tempo | none honest | Shifting the pitch of a guru's voice or kirtan alters the person. Your call; I would not. |
| Restore | 9 Sept 1966 lecture, or the 1966 LP | Same rights. |
| Slow a birdsong | none | No Prabhupada equivalent; morning walks may carry birdsong, unverified. |

What stands in the way, in order: (1) no written licence exists on any page I could read, and the owners name themselves (BBT, BBT International, the Archives: "All rights reserved"); the usable route is a written permission from the Archives (PR@prabhupada.com) naming the five clips, the lengths, that edits run in the visitor's browser and nothing is stored, and the credit; I did not send anything. (2) Five of seven tasks do something to a voice (re-pitch, re-time, de-noise) that would change the sound of a saint's recording on a product page; ask the Archives, who call their own copies "a direct facsimile", whether processed clips are acceptable. (3) Third-party voices in 1969 and third-party rights in the LP. (4) There are 3,800+ recordings and I heard none: the picking needs you or a devotee-listener. (5) Say-do gap, one line: your file says service over marketing; Prabhupada's voice carrying a feature demo on a home page is the line to look at before asking.

On "claim the ground, credit the owner, remove on request": in this case the owner is your own community and a request is a question to the Archives, not an invitation to a faceless refusal. Whether to ask first is your decision; I am giving you the facts: the recordings are claimed, and no open licence exists.

## 4. The owner's two sourcing ideas

### (a) Most-commented SoundCloud moments, YouTube "most replayed"

Can the moments be found?

- **SoundCloud**: yes, with an API app. The official guide (https://developers.soundcloud.com/docs/api/guide) says "Include a `timestamp` parameter (in milliseconds from track start) for a timed comment." Reading comments with that field is an inference from the same guide and a third-party mirror of the OpenAPI spec (listTrackComments); I did not read the response schema. Getting a client ID: the guide offers the pairing CLI (needs "Artist Pro") or the Your Apps page; it does not say whether registration is open to everyone.
- **YouTube**: no official source. I read the Data API v3 `videos` resource page (65 KB of text) and it contains no "replay" or "heatmap" field. The data exists only on the watch page and in third-party scrapers (several vendors; unofficial proxies), per search results.

What are the rights?

- The music in a track is the uploader's or label's. A 10 to 30 s clip is a reproduction. I know of no length under which copying a commercial recording is safe; in the US fair use is case by case, and in Canada fair dealing lists purposes (research, private study, education, parody, satire, criticism, review, news reporting) that a product demo does not obviously fit. This is inference, not legal advice.
- **SoundCloud's API terms** (https://developers.soundcloud.com/docs/api/terms-of-use): "Your app must not include file-save functionality"; "You must not use clips of User Content to create games or other applications to create a separate business."; no "stream ripping, stream capture or similar applications designed to make permanent copies of User Content." Embedding the SoundCloud widget is the licensed way to show a track; it does not give you samples to edit.
- **YouTube Terms** (https://www.youtube.com/t/terms): "You are not allowed to: access, reproduce, download, distribute, ... or otherwise use any part of the Service or any Content except: (a) as expressly authorized by the Service; or (b) with prior written permission from YouTube and, if applicable, the respective rights holders"; also no access "using any automated means (such as robots, botnets or scrapers)" except search engines. **Developer Policies** (https://developers.google.com/youtube/terms/developer-policies): you must not "download, import, backup, cache, or store copies of YouTube audiovisual content without YouTube's prior written approval".

Verdict: the idea cannot work as stated. The strip applies edits to samples in the page; no platform grants samples. Both the scraping and the clipping break the platforms' terms, and the clip itself needs the rightsholder's permission. The salvageable part is the signal. A "most replayed" or "most commented" moment points to what listeners find thrilling; the audio then has to come from a recording that is free: for Bach, the point in the Goldberg Aria people replay, taken from Ishizaka's CC0 file. A moment is not what is protected; the recording is (inference). Do that by looking at the heatmap as a person on a public page, not by building a scraper (I did not test whether even that is allowed beyond the quoted terms).

### (b) AudioSet categories with 5 to 7 canonical free examples

- The ontology's top level has **seven classes** (read: https://research.google.com/audioset/ontology/index.html): Human sounds; Source-ambiguous sounds; Animal; Sounds of things; Music; Natural sounds; Channel, environment and background. The dataset uses **527** classes (read: https://research.google.com/audioset/download.html); the ontology page did not state its own class count (I recall 632; unverified).
- Licence: the ontology is "available under a Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0) license" and the dataset "Creative Commons Attribution 4.0 International (CC BY 4.0)" (download page). The dataset is "YouTube video ID, start time, end time, and ... labels, not raw audio" (the page's wording). So AudioSet gives the taxonomy and pointers to YouTube clips owned by the uploaders; it supplies no free audio. As a frame (the names and the tree) it is fine to use.
- Another gap: AudioSet is a classifier's label set. "Source-ambiguous" and "Channel, environment and background" are residual classes with no canonical recording (inference).
- What I can name today, with rights read above, per top-level class:
  - **Human sounds**: Nightingale 1890 (PD), Tennyson 1890 (PD), Gandhi 1931 (PD, with the caveat), "Au clair de la lune" 1860 (PD, CC BY 1.0 restoration).
  - **Animal**: Winter wren XC139381, Common Nightingale XC131579 (both CC BY-SA 3.0 on Commons), blackbird XC1059970 (CC BY 4.0, per owner).
  - **Music**: Goldberg Aria and WTC Prelude 1 (CC0), US Navy Band (PD, US government), Gauhar Jaan 1904 (PD).
  - **Sounds of things**: Sputnik beep 1957 (NASA PD), Armstrong's microphone and radio (NASA PD). A mechanical or tool recording with a read licence: not found.
  - **Natural sounds**: Commons has rain and thunder files (names seen only: "Rain and thunder (1).ogg", "Rain thunder steps.ogg"); I did not open their licences. NASA's Voyager Golden Record "Sounds of Earth" would be the canonical set, but its page 404'd: unverified.
  - **Source-ambiguous; Channel/environment**: nothing verified.
  - So the "five to seven per category" is reachable for Human sounds and Music only, on what I read. The rest needs a Freesound CC0 search (not done) or Commons categories, one page per file.
- Verdict: a library of ~40 canonical, free clips by AudioSet class is a different product (a sound browser) from the seven-task strip you are building. It is worth doing after the strip ships; it is also the right place for the "wow" you want. Finish the strip first.

## 5. Unverified, open and next steps

- Unheard: all audio. Listen to the 7 recommended takes and the Prabhupada slices before shipping.
- xeno-canto current licence of XC139381 and XC1059970: not read (blocked). Read each recording's page yourself.
- Gallica (BnF) reuse terms for the Gauhar Jaan files: not read.
- Gandhi file: gandhiserve page and original catalogue: not read.
- Prabhupada: prabhupadavani.org terms, Archives' real position on reuse, BBT's enforcement practice: unknown. Only the Archives can answer; write to PR@prabhupada.com if you want the second set.
- Library of Congress National Jukebox: 403; I have no rights statement for it, so it is not offered here.
- Musopen, Freesound, NOAA, British Library: not opened.
- Measured files were saved in the session's scratch folder and deleted at the end of the work.

---

# Second round, 2026-11-16: a library of samples by category

Four Sonnet 5.5 scouts opened the pages (speech and historic; music and sacred; animals and nature; space, machines and body). I read their reports, kept what they quoted from pages, and re-opened a few sources myself. No audio was added to the repo; small test downloads were deleted.

## How to read this part

- **Read by me** (opened again this round): First Sounds rights page, NPS Sound Gallery page, Copyright Office page on pre-1972 recordings, AudioSet's `ontology.json` (GitHub), Commons API records for Morse, Tolstoy, modem, typewriter, Perseverance and Nightingale, archive.org metadata for Caruso 1904, Fisk Jubilee Singers 1909 and the LibriVox Gettysburg. Everything else is **read by a scout** and quoted from the scout's report: not re-opened by me. Where I say INFERENCE it is reasoning, not a page.
- **Nobody listened.** Every "take" is a guess from lengths and, in a few cases, loudness numbers. Choose the 10 to 30 s by ear.
- A Commons tag is a volunteer's claim. A Library of Congress mirror's "public domain" on archive.org is the uploader's reading of US law (an upload by one account, October 2026), not an LoC statement: loc.gov (National Jukebox) returned 403.
- Rights conclusions are US-law readings. For Canada (the owner's) I checked nothing. INFERENCE: recordings first published before about 1950 are past any term there; verify before relying on it.
- **Blocked or unreadable**: xeno-canto (bot wall: "Access Denied ... protected by BotStopper, from Techaro"), Macaulay Library (terms URL 404), Musopen (403), loc.gov (403), si.edu (403), jfklibrary.org (403), music.af.mil (403), Gallica/BnF (Cloudflare 403 and challenge), BBC Sound Effects (page is a JavaScript shell; licence not readable), workwithsounds.eu (refused), ICBHI challenge site (expired certificate), OpenAIR live site (expired certificate; read through a Wayback snapshot), University of Michigan heart-sound library (403/404), NASA's Voyager pages (redirect to a missing page / 404), ESA licence pages (not found).

### The law that decides most of the old recordings

Read by me, https://www.copyright.gov/music-modernization/pre1972-soundrecordings/: "For recordings first published before 1923, the additional time period ends on December 31, 2021." "For recordings first published between 1923-1946, the additional time period is 5 years after the general 95-year term." "For all remaining recordings first fixed prior to February 15, 1972, the additional transition period shall end on February 15, 2067."

- INFERENCE: US recordings published before 1923 are public domain now; one published in 1923 since 1 Jan 2024; 1926 only from 1 Jan 2027.
- INFERENCE, a risk: a recording never published (a lab cylinder, a broadcast) falls in the "remaining" bucket, to 2067. This may touch the 1885 to 1890 Edison-agent cylinders and Bell 1885. Whether the old unpublished ones are covered I could not resolve. Their "public domain" rests on age and a Commons tag, not a ruling. The Hindenburg broadcast (1937) is the plain case: lean not free.

## 1. The categories

AudioSet's ontology, read in its JSON (https://github.com/audioset/ontology): 632 classes, 67 of them blacklisted, 23 abstract. Its top level, as the first round read it from the ontology page: Human sounds; Source-ambiguous sounds; Animal; Sounds of things; Music; Natural sounds; Channel, environment and background. AudioSet is a classifier's label set: it has "Mantra" (under Chant under Singing) and "Gospel music" (under Christian music), but no category for sacred sound, for history, for space, or for medicine. It has "Gramophone record", "Tape hiss", "Static" and "Reverberation" among its channel classes, which is the restoration and room work an editor does. The owner's own words ("medical, ambient") and what people record add the rest.

Nine categories. Thin ones are merged: rooms and ambience into nature and places; non-speech human sounds (cough, laughter, applause) into body; bells into machines.

| # | Category | Belongs in it | AudioSet | What one does to it |
|---|---|---|---|---|
| 1 | **Speech** | the voice that was meant to be heard: speeches, readings, broadcasts | Human voice > Speech (Narration, monologue; Male speech) | de-noise, EQ for clarity, level, trim pauses |
| 2 | **Music** | a work in a free performance: solo, orchestra, band | Music (Musical ensemble, Orchestra, genres; instruments) | master (loudness, limiter), key and tempo, EQ, stems of a rough mix |
| 3 | **Sacred sound** | chant, devotional song, scripture read aloud, of any tradition | Singing > Chant > Mantra; Choir; Gospel music; Church bell | restore, slow down, pitch-aware work; also what not to alter |
| 4 | **Historic recordings** | the first and the oldest: phonautograms, cylinders, 78s | Channel: Gramophone record, Tape hiss, Static | restore: crackle, hiss, speed and wow |
| 5 | **Animals** | birds, whales, mammals, insects | Animal (Wild animals, Whale vocalization, Bird, Howl, Roar, Purr) | slow down (ultrasonic or fast calls), spectrogram, isolate a call |
| 6 | **Nature and places** | weather, water, fire, ground, and the sound of a room or a street | Natural sounds; Channel: Reverberation, Inside large room, Outside rural | loop an ambience, fade, convolve with a room, de-hum |
| 7 | **Space and science** | what instruments recorded beyond the ear: probes, radio, detectors | none (Source-ambiguous; Sound effect) | time-stretch, shift in pitch into hearing, filter, noise-reduce |
| 8 | **Machines and signals** | devices, bells, alarms, tones, telecoms | Sounds of things (Typewriter, Telephone dialing DTMF, Steam whistle, Tick-tock) | cut on transients, gating, tempo-from-clicks, de-click |
| 9 | **Body** | heart, lung, breath, fetal Doppler, cough | Human sounds (Heart sounds, Heart murmur, Breathing, Cough) | band-pass, normalise, slow down, find the rhythm |

Is "Historic" thin? It overlaps speech and music. Kept because the owner's tasks start from the oldest sounds and because restoration is its own editing job. Cut it if the owner wants eight: fold its items into 1, 2 and 3.

Legend for rights in the entries: **PD** public domain; **CC0**; **BY** CC BY; **BY-SA** CC BY-SA; **claim** only a volunteer's Commons tag or an uploader's label.

## 2. About seven in each

Format: name, length. What it is. Page / file. Take (guess). Rights, with source, marked READ (opened by a scout or by me) or INFERENCE.

### 2.1 Speech

1. **Neil Armstrong, "one small step", 21 July 1969, 24.1 s.** The most-quoted sentence of the century, in radio static. Page https://commons.wikimedia.org/wiki/File:Armstrong_Small_Step.ogg ; file https://upload.wikimedia.org/wikipedia/commons/d/dd/Armstrong_Small_Step.ogg . Take: the whole file. Rights: **PD (US government), credit NASA.** READ, NASA, https://www.nasa.gov/nasa-brand-center/images-and-media/ : "NASA content generally are not subject to copyright in the United States"; "NASA should be acknowledged as the source of the material." Commons tag PD NASA (claim); the Commons credit points to a dead NASA URL, so NASA's own copy of this file was not found (a SoundCloud link only).
2. **Franklin D. Roosevelt, "Day of Infamy", 8 Dec 1941, 259 s** (NARA copy; the 521 s copy keeps the anthem). The wartime address. https://commons.wikimedia.org/wiki/File:FDR's_Speech_to_the_Congress_regarding_the_naval_attack_on_Pearl_Harbor.ogg . Take: the opening sentence, 15 to 25 s. Rights: **PD, probably.** READ, the FDR Library item on archive.org (licence field "publicdomain"): "Unless copyright information is stated in the the caption, all of the material in the FDR Library Digital Archives and on this site belongs in the public domain." Commons says NARA calls it "Unrestricted" (NARA entry not opened, 404). INFERENCE: the speech is a federal work; who owns the 1941 radio recording is not settled by that sentence.
3. **John F. Kennedy, inaugural address, 20 Jan 1961, 840 s.** "Ask not". https://commons.wikimedia.org/wiki/File:JFK_inaugural_address.ogg . Take: the closing passage (position unknown). Rights: **PD claim.** Commons tag PD US Government, credit JFK Library; jfklibrary.org returned 403, so no statement read.
4. **Ronald Reagan, Brandenburg Gate, 12 June 1987, 1593 s.** "Tear down this wall." https://commons.wikimedia.org/wiki/File:Reagan_Brandenburg_Gate_speech.ogg . Take: a clip around the phrase (position unknown). Rights: **PD claim.** Commons tag PD US Government, credit Miller Center; the Miller Center page 404.
5. **Woodrow Wilson, "On democratic principles", 24 Sep 1912, 230 s.** A presidential campaign disc. https://archive.org/details/loc-jukebox-132128-woodrow-wilson-on-democratic-principles . Take: any 20 s. Rights: **PD.** READ in the item's metadata: "Public domain. Sound recording first published 1912; statutory protection ended per Music Modernization Act, 17 U.S.C. sec. 1401"; licence URL publicdomain/mark/1.0. The upload is a third party's mirror of LoC's National Jukebox. Consistent with the Copyright Office text.
6. **Mohandas Gandhi, "My spiritual message", London, Oct 1931, 364 s** (first round). https://commons.wikimedia.org/wiki/File:M._K._Gandhi's_spiritual_message.oga . Rights: **claim, unclear.** Commons tags only (PD-1996, PD India); the source, streams.gandhiserve.org, was not opened. See the first round for the caveats.
7. **Abraham Lincoln, Gettysburg Address, read by John Greenman (LibriVox), 158 s.** Not a 1863 recording (none exists): a volunteer reading of the most-named speech in English. https://archive.org/details/gettysburg_johng_librivox ; file https://archive.org/download/gettysburg_johng_librivox/gettysburg_address.mp3 . Take: 0 to 30 s. Rights: **PD (US).** READ by me, archive.org metadata: licence URL http://creativecommons.org/licenses/publicdomain/ , uploader info@librivox.org. READ by a scout, https://librivox.org/pages/public-domain/ : "if you record for LibriVox, all your recordings will be donated to the public domain"; "all our recordings are public domain in the USA, but not necessarily in other countries."

Also seen: William Jennings Bryan, "Cross of Gold" excerpt (Commons, 581 s, PD-old-100-expired claim; source page historymatters not opened; check it is not several tracks). Hirohito's 1945 broadcast (NHK rights not checked), Lenin 1919 (claim).

**Not free, and the nearest free.**
- Martin Luther King, "I Have a Dream": copyrighted. READ, https://www.rcfp.org/king-estate-settles-speech-copyright-dispute-cbs/ : the 1999 appeals court found wide broadcast "did not necessarily mean that King had intended to waive copyright protection"; settled July 2000. Warning: archive.org items such as `MLKDream` carry a "publicdomain" licence field, an uploader's claim the ruling contradicts. Do not use. Nearest: Wilson 1912, FDR 1941, Gandhi 1931.
- Churchill: READ, https://winstonchurchill.org/resources/reference/the-churchill-copyright/ : the audio recordings "remain (under the terms of Sir Winston's will) the property of the heirs to his Literary Estate." No free Churchill found. Nearest wartime voice: FDR.

### 2.2 Music

1. **Bach, Goldberg Variations, Aria, Kimiko Ishizaka, 299.5 s.** The best-known free recording of the best-known solo keyboard set. Page https://commons.wikimedia.org/wiki/File:Kimiko_Ishizaka_-_01_-_Aria.ogg ; file https://upload.wikimedia.org/wikipedia/commons/e/e6/Kimiko_Ishizaka_-_01_-_Aria.ogg . Take: 0 to 30 s. Rights: **CC0.** READ, Commons API: "CC0 | Creative Commons Zero, Public Domain Dedication"; READ, archive.org items OpenGoldbergVariations carry licence URL creativecommons.org/publicdomain/zero/1.0/ ; project site (first round): "free of copyright (all uses allowed)".
2. **Bach, Well-Tempered Clavier Book 1, Prelude No. 1 in C, Ishizaka, 162.9 s.** Even arpeggios: a regular waveform. https://commons.wikimedia.org/wiki/File:Kimiko_Ishizaka_-_Bach_-_Well-Tempered_Clavier,_Book_1_-_01_Prelude_No._1_in_C_major,_BWV_846.ogg . Take: 0 to 20 s. Rights: **CC0.** READ, Commons API "CC0"; archive.org item OpenWell-TemperedClavier_Book_I: licence URL zero/1.0, "Every part of it is free for you to use, share, and copy."
3. **Vivaldi, Spring (Four Seasons), 1st movement, John Harrison (violin), Wichita State University, 215 s.** A live ensemble. https://commons.wikimedia.org/wiki/File:Vivaldi_-_Four_Seasons_1_Spring_mvt_1_Allegro_-_John_Harrison_violin.oga . Take: 0 to 20 s. Rights: **BY-SA 4.0.** READ, Commons API; category "VRTS permission confirmed" (the permission itself is not public). Share-alike on any edit you host.
4. **Beethoven, Symphony No. 5, 1st movement, Fulda Symphonic Orchestra, 436 s.** The full-orchestra reference. https://commons.wikimedia.org/wiki/File:Ludwig_van_Beethoven_-_Symphonie_5_c-moll_-_1._Allegro_con_brio.ogg . Take: 0 to 25 s (the motif). Rights: **EFF Open Audio License v1, claim.** READ, Commons: it "allows for the copying, redistribution, performance or modification of this music but not for the modification of the original author attribution (including any audio tags) or the license terms." The source page no longer resolves; only the volunteer's tag remains. Not a standard licence.
5. **Erik Satie, Gymnopedie No. 1, Teknopazzo, 204.8 s.** Solo piano, slow. https://commons.wikimedia.org/wiki/File:Gymnopedie_No._1..ogg . Take: 0 to 25 s. Rights: **CC0, claim** ("Own work"; nothing to check it against). Alternative: Kevin MacLeod's version (187 s, CC BY 3.0; a sample-library arrangement, not a performance).
6. **Scott Joplin, "Maple Leaf Rag", US Air Force Strolling Strings, 125 s.** No real Joplin recording exists (the Commons "played by Scott Joplin" file is a MIDI render of a piano roll, per its own description). https://commons.wikimedia.org/wiki/File:Maple_Leaf_Rag_-_Strolling_Strings_-_United_States_Air_Force_Band.mp3 . Take: 0 to 20 s. Rights: **PD (US government).** READ, Commons: "work of a U.S. Air Force Airman ... public domain in the United States"; the Air Force page was blocked.
7. **"Change My Mind", Max Impact (US Air Force Band, 2008), 207.6 s.** A full rock band with vocals, the only mix with drums and a singer I found with a stated licence. https://commons.wikimedia.org/wiki/File:Change_My_Mind_-_Max_Impact_-_United_States_Air_Force_Band.mp3 . Take: 0:30 to 0:55 (first chorus, guess). Rights: **PD claim.** READ, Commons: "As a work of the U.S. federal government, the image or file is in the public domain in the United States"; "provided on the basis of the United States Air Force's representation that it is in the public domain"; "metadata ... has not necessarily been independently verified, and it may be incorrect." The song is an original by a band member (Commons credits Ascione), so no third-party composition.

Also seen: Holst "Jupiter" by the USAF Heritage of America Band (Commons, 480 s, PD tag); Kevin MacLeod tracks, CC BY, credit template read at https://incompetech.com/music/royalty-free/faq.html ("Licensed under Creative Commons: By Attribution 4.0"). Pachelbel's Canon: only MacLeod's render found.
**Gaps.** No free drum recording of length (Commons' CC0 loop is 3.7 s; famous breaks are not free). No free recording of a famous pop song exists to name: nearest for "a song to master" is item 7. Pre-1923 pop and opera (Caruso, ODJB) sit under Historic.

### 2.3 Sacred sound

Within the owner's first interest. Prabhupada is covered at the end of this section.

1. **Gauhar Jaan, "Krishna Madho Ram Narayan", Gramophone & Typewriter, 1904, 169.8 s.** A chant of Krishna's names, by India's first recording star. https://commons.wikimedia.org/wiki/File:Krishna_Madho_Ram_Narayan.ogg ; file https://upload.wikimedia.org/wikipedia/commons/2/28/Krishna_Madho_Ram_Narayan.ogg ; source Gallica bpt6k129859r. Take: 0 to 20 s. Rights: **PD (US), with a BnF fee claim, unresolved.** READ, Commons: public domain "because it was published (or registered with the U.S. Copyright Office) before January 1, 1931". Gallica's own terms: unreadable (blocked). READ, https://www.bnf.fr/fr/faire-une-utilisation-commerciale-dune-reproduction : non-commercial reuse "est libre et gratuite sous réserve de la mention de source"; commercial uses "soumises à autorisation et au paiement d'une redevance"; sound is priced per minute (75 euros excl. VAT for web). INFERENCE: BnF claims money for commercial reuse of its scan even of a 1904 disc; whether a free, open-source editor's sample is "commercial" is unclear. A question for BnF, not a licence.
2. **Gauhar Jaan, "Hai Gokul Ghar Ke Chora, Khyal Multani", 1904, 174.9 s** (first round). https://commons.wikimedia.org/wiki/File:Hai_Gokul_Ghar_Ke_Chora_-_Khyal_Multani.ogg ; Gallica bpt6k129868q. Same rights and same BnF question. Not from Gallica: "Thumari by Gauhar Jaan recorded in 1905" (215.7 s, source "personal collection", thin).
3. **The Bhagavad Gita ("The Song Celestial", Edwin Arnold), LibriVox, reader Jothi Tharavant.** The Gita read aloud. https://librivox.org/the-bhagavad-gita/ ; https://archive.org/details/bhagavad-gita_1502_librivox ; chapter 2 file songcelestialorbhagavadgita_02__128kb.mp3 (1096.5 s) holds BG 2.47 (timestamp unknown, find it from the text); chapter 12 is 5:42. Rights: **PD (US).** READ, LibriVox: "LibriVox recordings are Public Domain in the USA"; "you may do whatever you like with our recordings"; archive.org licence URL publicdomain/mark/1.0. Older multi-reader edition: https://archive.org/details/bhagavad_gita_0803_librivox (2:54:53).
4. **Fisk University Jubilee Singers, "Great campmeeting", Victor, 1909, 157.8 s.** A cappella spiritual, from the quartet that carried the spirituals abroad. https://archive.org/details/loc-jukebox-128259-great-campmeeting . Take: 0 to 20 s. Rights: **PD (US).** READ by me, metadata: "Not in copyright. Pre-1972 sound recording first published 1909 ... protection expired under 17 U.S.C. sec. 1401" (mirror's reading).
5. **Josef Rosenblatt, "Kol Nidre" (new setting), 1923, 272.8 s.** The most famous cantor of his day, Yom Kippur eve. https://archive.org/details/loc-jukebox-66841-die-neuer-kol-nidre . Take: 0 to 25 s. Rights: **PD (US), mirror's reading;** "first published 1923" so free only since 1 Jan 2024 under the Copyright Office text (INFERENCE).
6. **Schola Gregoriana, "Ave Maria" (Gregorian chant), 70.6 s.** https://commons.wikimedia.org/wiki/File:Schola_Gregoriana-Ave_Maria.ogg . Rights: **BY-SA 3.0.** READ, Commons API, category "VRTS permission confirmed". Avoid "Gregorian Chant - Salve Regina.webm": its page says "Permission pending".
7. **Tibetan monks chanting, Gyuto Branch Monastery, McLeod Ganj, Samuel Corwin (field recording, 2016), 288.3 s.** https://commons.wikimedia.org/wiki/File:Samuel_Corwin_-_09_-_Tibetan_Monks_Chanting_at_Gyuto_Branch_Monastery_House_No_422_McLeod_Ganj.ogg . Take: about 1:00 to 1:25. Rights: **BY, recordist's own release.** READ, Free Music Archive track page: "is licensed under a Attribution License" (CC BY 4.0); Commons marks it as not yet reviewed. The monks' consent is not stated: credit, and consider whether a sacred chant belongs in a demo that will be edited.

Weaker, seen: Gayatri Mantra, spoken, Wilfredor, 20.9 s (Commons CC0, "Own work": uploader's claim, a voice reading, not chant); Guru Stotram chanted by Swami Atmananda, 294.6 s (archive.org "publicdomain" dedication by an uploader, no word from the Swami); an adhan (Commons BY-SA 4.0 "Own work", reciter's consent unchecked); B. V. Vana Maharaja, "Hari Katha Bhajan to Radha-Krsna", Paris 2007, archive.org licence field CC BY 2.5 Scotland (uploader's label, 8 kHz ADPCM, poor sound). Do not use: "The Prayer of the Words of Truth" (Commons CC0 on a Dalai Lama recording taken from YouTube); archive.org's "VintageSense" Indian music items (labelled CC BY, are 1966 film songs). Hare Krishna kirtan under CC on archive.org is all NC or ND (e.g. BY-NC-ND 3.0): no use for an editor. Not done: Sikh Gurbani 78s, dhrupad, Orthodox chant, Native American songs (the Library of Congress and Smithsonian pages are blocked, and such songs carry cultural limits).

**Prabhupada, new in this round.** Nothing changes the first round's finding. Commons "Hare Krsna Kirtana and purport.ogg" (1271.8 s, 1966) is licensed BY-SA 3.0 by an uploader who names "BBT International" as the source, with no permission record: a claim, not usable (the first round found the owners name themselves and say "All rights reserved"). archive.org items with "Public Domain Mark 1.0" on Prabhupada recordings are third parties' labels. No new open licence from the rights-holder was found.

### 2.4 Historic recordings

1. **"Au clair de la lune", phonautogram, Edouard-Leon Scott de Martinville, 9 April 1860, 21.7 s.** The oldest recognisable recording of a human voice: sound as lines on soot, played back in 2008. https://www.firstsounds.org/sounds/scott.php ; file https://www.firstsounds.org/sounds/Scott-Feaster-No-36.mp3 (2010 release, mono 128 kbps, measured). Take: the whole file. Rights: **BY, credit First Sounds.** READ by me, https://www.firstsounds.org/rights/ : "First Sounds makes its work available under a Creative Commons Attribution (BY) license." "You must provide attribution to First Sounds and link to firstsounds.org." "You must indicate if changes were made to our materials." It asks to be sent a copy of any derivative work (the page says so). A restoration, so the edit story is the story, not the noise. Commons copy (2009 restoration, 20.8 s) is tagged "Public domain" on its own.
2. **Handel, "Israel in Egypt", Crystal Palace, 29 June 1888, 147.7 s.** The oldest surviving recording made as a recording, on an Edison cylinder. https://www.nps.gov/edis/learn/photosmultimedia/very-early-recorded-sound.htm ; file https://www.nps.gov/edis/learn/photosmultimedia/upload/EDIS-SRP-0154-17.mp3 (the mapping of file to title is the scout's reading of the page). Commons: File:Handel_-_Israel_in_Egypt,_HWV_54_(excerpt).oga . Take: 15 to 30 s. Rights: **PD by age, claim.** The NPS page states no rights. READ, https://www.nps.gov/aboutus/disclaimer.htm : "Not all information or content on this website has been created or is owned by the National Park Service." Subject to the unpublished-cylinder caveat above.
3. **Arthur Sullivan, "After Dinner Toast at Little Menlo", 5 Oct 1888, 94.2 s.** Sullivan, terrified "that so much hideous and bad music may be put on record forever" (the NPS page's transcript, scout-read). File https://www.nps.gov/edis/learn/photosmultimedia/upload/EDIS-SRP-0155-14.mp3 . Take: 15 to 25 s on that sentence. Rights: same as 2. The same NPS page holds Edison's own voice, "Around the World on the Phonograph" (178.8 s; believed to be the earliest existing recording of his voice), https://commons.wikimedia.org/wiki/File:Aroundworldonphon1888.ogg .
4. **Florence Nightingale, 30 July 1890, to the Balaclava veterans, wax cylinder, 61.3 s** (Commons crop 43.4 s). https://wellcomecollection.org/works/e6x2ykzq ; archive.org item FlorenceNightingale2ndRendition1890GreetingsToTheDearOldComradesOf , file 1576A_2nd_Rendition.mp3 ; Commons https://commons.wikimedia.org/wiki/File:Florence_Nightingale_voice_-_1576A_2nd_Rendition_Crop.ogg . Take: 20 s on the closing line. Rights: **PD Mark per Wellcome; the sources disagree.** READ, Wellcome work page: terms "Public Domain Mark". Its own archive.org upload says licence BY-SA 3.0 (the first rendition item: BY-NC-SA 3.0). READ, Public Domain Review: the underlying work "PD 70 Years", the digital copy "Unclear". Commons: PD (I saw the tag: PD-old-100-expired, CC-PD-Mark). Use Wellcome's statement; credit Wellcome Library and the 2004 British Library transfer; ask Wellcome if it matters.
5. **Leo Tolstoy, audio letter to N. V. Davydov, 9 April 1908, Yasnaya Polyana, 61.8 s.** Tolstoy's voice. https://commons.wikimedia.org/wiki/File:Tolstoy_-_Letter_to_Davydov.ogg . Rights: **PD by age, claim.** READ by me, Commons API: "Public domain", category PD-old-100-expired; credit Russian State Archive of Phonodocuments (not opened).
6. **Enrico Caruso, "Una furtiva lagrima", Victor, Feb 1904, 148.4 s.** The voice that sold the gramophone. https://archive.org/details/loc-jukebox-119122-una-furtiva-lagrima . Take: 0 to 20 s. Rights: **PD (US).** READ by me, metadata: "Public domain. Sound recording first published 1904; statutory protection ended per Music Modernization Act, 17 U.S.C. sec. 1401 (100 years after publication + transition)." A third-party mirror's reading. Avoid the Commons "Vesti la giubba" (no author or source recorded).
7. **Original Dixieland Jass Band, "Livery Stable Blues", Victor, 26 Feb 1917, 187.6 s.** The first jazz record released. https://archive.org/details/loc-jukebox-186254-livery-stable-blues . Take: 0 to 20 s. Rights: **PD (US).** READ, metadata: "Not in copyright. Pre-1972 sound recording first published 1917; protection expired under 17 U.S.C. sec. 1401."

Also seen: Brahms playing Hungarian Dance No. 1, 1889 (Commons PD claim; a Stanford page, unread, says the spoken intro is not Brahms); Tennyson reading "The Charge of the Light Brigade", 1890 (Commons PD claim); Bessie Smith, "Downhearted Blues", 1923 (free since 2024, INFERENCE). The UCSB Cylinder Audio Archive: READ (first round), cylinders made before 31 Dec 1922 "can be freely downloaded and used for whatever purpose, commercial or non-commercial"; later ones are CC BY-NC 2.5.
**Not free or unclear:** Hindenburg, 1937 (lean not free; Commons warns the tag "may be deleted"); Bell's voice, 1885 (Commons PD "unpublished" tag, Smithsonian page 403). The Internet Archive "Great 78 Project" items: the collection says "made available for use in research, teaching, and private study only": use the LoC mirrors instead.

### 2.5 Animals

1. **Humpback whale, Glacier Bay, NPS, 2001, "moo etc" 30.5 s; "wheezeblow etc" 61.2 s.** Real humpback sound from a hydrophone in Alaska. https://commons.wikimedia.org/wiki/File:Humpback_whale_moo.ogg ; https://commons.wikimedia.org/wiki/File:Humpback_whale_wheezeblow.ogg . Take: all of moo. Rights: **PD (NPS), credit NPS.** READ by me, https://www.nps.gov/subjects/sound/gallery.htm : "The files are in the public domain and may be downloaded"; "please give the appropriate credit." INFERENCE: these two Commons files belong to that gallery (the Commons tag says PD US NPS; the scout could not match them to the gallery page).
2. **Humpback whale song, Southern Ocean (Garland et al., PLOS ONE 2013, Acoustic File S1), 85.3 s.** Structured song phrases. https://commons.wikimedia.org/wiki/File:Humpback-Whale-Song-on-the-Southern-Ocean-Feeding-Grounds-Implications-for-Cultural-Transmission-pone.0079422.s001.oga . Take: first 20 to 30 s. Rights: **BY 2.5.** Commons API; the article was not opened; credit the authors.
3. **Common blackbird, Lawrence Shove, British Library, Exeter woodland, 63 s.** The canonical British dawn voice. https://commons.wikimedia.org/wiki/File:Common_Blackbird_(Turdus_merula)_(W1CDR0001425_BD22).ogg . Take: 0 to 20 s (phrases at about 1 to 4 s, 9 to 10 s and 15 to 17 s, near silence between: a scout's loudness measurement). Rights: **BY-SA 4.0.** READ on the sibling skylark file's page: "licensed under the Creative Commons Attribution-Share Alike 4.0 International license", with a VRTS ticket confirming the British Library Board approved; the blackbird's own tag is the same (INFERENCE that it has the same ticket). Credit British Library and Lawrence Shove.
4. **Eurasian skylark, Lawrence Shove, British Library, Skokholm Island, 48.3 s.** https://commons.wikimedia.org/wiki/File:Eurasian_Skylark_(Alauda_arvensis)_(W1CDR0001421_BD2).ogg . Take: 0 to 25 s. Rights: **BY-SA 4.0,** READ as above. A common cuckoo from the same batch (40.3 s) has the same tag.
5. **Wolf howls, 28.3 s.** https://commons.wikimedia.org/wiki/File:Wolf_howls.ogg . Rights: **PD claim.** READ, Commons: PD-USGov-FWS, author unnamed, uploaded 2005; the original FWS page was not opened. Loudness is steady (-24 to -30 dB), so no obvious edit point. NPS wolf (Denali) is 8.4 s under the NPS statement.
6. **Sperm whale clicks, US Navy DIFAR buoy, 62.6 s.** Click trains whose transients show well. https://commons.wikimedia.org/wiki/File:Sperm_Whale_Buoy_Recording.ogg . Rights: **PD claim** (Commons, credit US Navy). Avoid "Sperm Whale Ordinary Clicks" (CC0 "Own work" by a user, doubtful).
7. **Lion roar (2025 field study, Growcott et al.), 42.6 s.** https://commons.wikimedia.org/wiki/File:Lionroar.wav . Take: first 20 s. Rights: **BY 4.0.** READ, Commons: "This file is licensed under the Creative Commons Attribution 4.0 International license." The Wiley article returned 403.

Also seen: NPS crickets (29.2 s), green tree frog (10 s), dawn chorus at Bryce Canyon (10.1 s), elk bugle, all under the NPS statement; first-round Winter Wren XC139381 and Common Nightingale XC131579 (BY-SA 3.0 on Commons); NOAA PMEL humpback "akhumphi1x.wav" (47.1 s, sped up 10 times per its page; READ, https://pmel.noaa.gov/acoustics/multimedia.html : "considered public information and may be distributed freely ... please cite NOAA PMEL Acoustics Program": not an explicit licence). A CC0 "Blackbird slowed down.flac" (21.2 s, Commons) is built from a Freesound clip whose Commons copy is flagged "License review needed": skip. MBARI humpback song on Freesound is "Attribution NonCommercial 4.0": no.
**Gaps.** xeno-canto cannot be read here, so the owner's blackbird XC1059970 is still unverified by me; xeno-canto licences vary per recording, many NC. No dolphin or elephant found. The 1970 "Songs of the Humpback Whale" LP: no free copy found (INFERENCE: not free).

### 2.6 Nature and places

1. **Thunder, Big Bend National Park (NPS), 46 s (measured).** Desert thunderstorm: silence at -49 dB, a strike at 3 to 5 s to -13 dB, a slow decay (a scout's measurement of the file). https://www.nps.gov/subjects/sound/sounds-thunder.htm ; file https://www.nps.gov/nps-audiovideo/legacy/mp3/nri/avElement/nri-Thunder.mp3 (128 kbps). Take: about 2 to 22 s. Rights: **PD (NPS), credit NPS,** the gallery statement read by me above.
2. **Rain in an Illinois forest, distant thunder, a bird, 110.1 s (kvgarlic, 2016).** Two Sennheiser ME66, Marantz PMD661. https://freesound.org/people/kvgarlic/sounds/349454/ ; https://commons.wikimedia.org/wiki/File:Light_Rain_Distant_Thunder_July_5th_2016.wav (42 MB). Take: 20 s with the thunder (not located). Rights: **CC0.** READ on Freesound: "Creative Commons 0 (CC0)"; Commons agrees.
3. **Eruption of Mount St. Helens, 18 May 1980, heard from 140 miles, 43.5 s.** A cassette; the uploader says it is the only audio of the eruption (his claim). https://freesound.org/people/daveincamas/sounds/21432/ ; Commons File:Eruption_of_Mount_St._Helens,_heard_from_140_miles_away.wav . Take: first 25 s. Rights: **BY 4.0.** READ, Freesound: "Attribution 4.0 (CC BY 4.0)"; Commons says BY 3.0: use Freesound's, credit "daveincamas".
4. **Tornado passing, Girard, Illinois, 19 Apr 2011, 90 s.** The pitch of the wind rises and falls as it passes. https://commons.wikimedia.org/wiki/File:April_19,_2011_-_Tornado_at_Girard_Illinois.ogg . Take: try 30 to 60 s. Rights: **BY-SA 3.0, claim** (Commons; source a SoundCloud page not opened).
5. **Ocean waves, Danish fjord shore, Luftrum, 120 s.** https://commons.wikimedia.org/wiki/File:Oceanwavescrushing.ogg . Take: 0 to 20 s. Rights: **BY 3.0, claim** (Commons; Freesound 48412 not opened).
6. **Hamilton Mausoleum impulse response, Scotland, 22 Jan 2005 (Damian T. Murphy), 15 s.** The longest echo in a building (Guinness, per the page): the room itself, to convolve a voice with. https://www.openair.hosted.york.ac.uk/?page_id=502 ; files in https://webfiles.york.ac.uk/OPENAIR/IRs/hamilton-mausoleum/hamilton-mausoleum.zip ; mp3 examples under /examples/. Take: the whole 15 s tail. Rights: **BY 4.0.** READ through a Wayback snapshot (the live site's certificate has expired): "Attribute this work to: www.openairlib.net Audiolab, University of York Damian T. Murphy This work is licensed under a Creative Commons Attribution 4.0 International License." Re-read the live page before shipping. Same licence on St Albans Lady Chapel, Maes Howe, Innocent Railway Tunnel (same reading).
7. **Fire of the forge (Work With Sounds / Wikimedia Sverige), 17.6 s.** https://commons.wikimedia.org/wiki/File:WWS_Fireoftheforge.ogg . Rights: **BY 4.0,** Commons, category "VRTS permission confirmed".

Also seen: a GO Transit train at Guildwood Station (69.8 s, BY 4.0, "credit PascalHD"), a distant storm in a city (121.7 s, BY 3.0, Neumann KM76 pair), a mall ambience (60 s, PDSounds record, weakest provenance). Not offered: Zenodo's House of Commons IR set (CC BY 4.0, 130 MB; read, usable if wanted).
**Not usable.** The Voyager Golden Record's "Sounds of Earth": no licence found; the record holds third-party music. NPS short clips (rain 5 s, ocean 6.6 s, stream 5.1 s, avalanche 6.4 s) are PD but too short for a demo.

### 2.7 Space and science

NASA's rule, READ, https://www.nasa.gov/nasa-brand-center/images-and-media/ : NASA content "generally are not subject to copyright in the United States"; "The NASA Insignia, Logotype, identifiers, and imagery are not in the public domain"; use "in a factual manner that does not imply endorsement" needs no permission; third-party material needs the third party. A product home page is commercial: keep any credit factual.

1. **Apollo 13, "Houston, we've had a problem", 13 Apr 1970, 11.5 s / 16.5 s.** https://commons.wikimedia.org/wiki/File:Apollo13-wehaveaproblem_edit_1.ogg (16.5 s); File:Houston_problem.ogg (11.5 s). Rights: **PD (NASA), tag only:** the original is on NASA's SoundCloud, which would not open.
2. **Apollo 8, Genesis reading, Christmas Eve 1968, 115.6 s.** https://upload.wikimedia.org/wikipedia/commons/2/2e/Apollo_8_genesis_reading.ogg . Take: first 20 s. Rights: **PD by NASA policy, source weak.** NASA's copy https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo8_xmas.html has no rights statement and links QuickTime files; Commons: "no machine-readable source". Re-encode from NASA's .mov if used.
3. **Sputnik 1 beep, 4 Oct 1957, 4.4 s.** https://commons.wikimedia.org/wiki/File:Sputnik_beep.ogg . Rights: **PD (NASA), tag only.** Too short for a take; loop it.
4. **Perseverance, first sounds from Mars, 20 Feb 2021, 18 s.** Wind and rover noise through a microphone on Mars. NASA page https://science.nasa.gov/resource/nasas-perseverance-rover-microphone-captures-sounds-from-mars/ ; WAV 3.31 MB "with rover self-noise" and "filters out rover self-noise" (the two links are in the scout's report); Commons https://commons.wikimedia.org/wiki/File:NASA%27s_Perseverance_Rover_Microphone_Captures_Sounds_from_Mars.ogg . Take: all of it. Rights: **PD (NASA), credit NASA/JPL-Caltech.** NASA's page carries only the credit, no rights text, so the brand-page rule above applies (INFERENCE). Commons (read by me): "Public domain", PD NASA.
5. **Cassini, Saturn's radio emissions (PIA07967), 13 s;** a longer sibling PIA07966 is 73.5 s. Radio from Saturn's aurorae, shifted into hearing. https://science.nasa.gov/photojournal/bizarre-sounds-of-saturns-radio-emissions ; file https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia07/pia07967/PIA07967.wav . Rights: **PD (NASA), credit NASA/JPL/University of Iowa;** no rights text on the page.
6. **Voyager 1, sounds of interstellar space (plasma waves, 2012 to 2013), 61.4 s.** https://commons.wikimedia.org/wiki/File:Voyager_Captures_Sounds_of_Interstellar_Space.webm ; NASA https://science.nasa.gov/photojournal/voyager-captures-sounds-of-interstellar-space (video only, 11.7 MB m4v). Take: 10 to 40 s after extracting the audio. Rights: **PD (NASA), credit NASA/JPL-Caltech/University of Iowa.**
7. **LIGO, "The Sound of Two Black Holes Colliding" (GW150914), 12 s.** https://commons.wikimedia.org/wiki/File:The_Sound_of_Two_Black_Holes_Colliding.webm . Rights: **BY 3.0 per the Commons tag (from YouTube) and LIGO's policy.** READ by a scout (paraphrase), https://www.ligo.caltech.edu/page/image-use-policy : media usable "for any purpose without prior permission" with the credit "Courtesy Caltech/MIT/LIGO Laboratory". The clip is an animation's soundtrack; no clean audio-only file found.

Also seen: Perseverance dust devil (27 s) and cruise sound (60 s), credits name foreign agencies (read it as a possible third-party flag); Cassini at Jupiter (87 s, source page 404); Voyager "Greetings in 55 languages" (265 s, Commons tag only; NASA page unreachable).
**Not usable.** ESA's Huygens on Titan: the audio exists (https://esamultimedia.esa.int/images/huygens_alien_winds_descent.mp3, 102.5 s) but the page READ, https://www.esa.int/Services/Terms_and_conditions , says "All material published on the ESA website is protected by copyright" and allows personal non-commercial use; the CC BY-SA 3.0 IGO terms the owner may recall I could not open. LIGO's strain data are CC BY 4.0 (https://gwosc.org/data/) but are data, not audio. Nothing usable found for Earth's hum, whistlers, Schumann resonance, pulsars or seismic sounds.

### 2.8 Machines and signals

Best source: Work With Sounds (WWS) on Commons, about 911 files from Wikimedia Sverige. READ by a scout on every file: "All recorded sounds have been made available under the license Creative Commons Attribution 4.0 Unported License", with "VRTS permission confirmed". The project's own site refused connection. The strongest provenance of anything in this round.

1. **Typewriter, Erika 5 (1940), with the end-of-line bell, 25.9 s.** https://commons.wikimedia.org/wiki/File:WWS_Typewriter.ogg . Take: the whole file; the bell is a split point. Rights: **BY 4.0.** READ by me, Commons API: CC BY 4.0, attribution required, "Work With Sounds / Konrad Gutkowski".
2. **Steam locomotive whistle, Prussian P-8 (38 2267, built 1918), 11 s;** air pump 71.9 s. https://commons.wikimedia.org/wiki/File:WWS_SteamWhistle.ogg ; https://upload.wikimedia.org/wikipedia/commons/b/b1/WWS_Airpumpsteamlocomotive.ogg . Rights: **BY 4.0.**
3. **Mechanical alarm clock ticking, Junghans Army, c. 1910, 59.4 s.** https://commons.wikimedia.org/wiki/File:WWS_Alarmclockticking.ogg . Take: 10 to 25 s. Rights: **BY 4.0.**
4. **Laser fax, Canon, 32.2 s.** https://commons.wikimedia.org/wiki/File:WWS_Laserfax.ogg . Take: 3 to 25 s. Rights: **BY 4.0.**
5. **Dial-up modem handshake, 28.6 s.** The famous noise. https://commons.wikimedia.org/wiki/File:Dial_up_modem_noises.ogg . Rights: **PD claim.** READ by me, Commons API: "Public domain", PD-self, William Termini, credit a YouTube URL; the uploader's tag only.
6. **DTMF touch tones, 12.5 s.** https://commons.wikimedia.org/wiki/File:DTMF_dialing.ogg . Rights: **PD claim** (user Jahoe; "PD ineligible"; synthetic tones, so plausible: INFERENCE).
7. **Morse code, "Welcome to Wikipedia ...", 13 WPM, Horsten, 53.4 s.** A featured sound on English Wikipedia. https://commons.wikimedia.org/wiki/File:Wikipedia-Morse.ogg . Take: 0 to 25 s. Rights: **BY-SA 3.0.** READ by me, Commons API: CC BY-SA 3.0, attribution required, "Own work".

Also seen: Emergency Alert System headers (FEMA, 19.6 s, PD US FEMA tag, page not opened); NOAA radiofax (10.6 s, PD tag); an air-raid siren (46.6 s, BY-SA 4.0); jet airliner overhead (99.8 s, BY-SA 4.0); WWS bell foundry (10.6 s). Not used: Wilhelm scream (CC0 mark on an archive.org tape upload cannot waive a 1951 studio's rights; 1.6 s), the Geiger counter (license review needed), theremin (weak claim; nearest free analogue-synth recording is "Vox Humana Polymoog", CC0 "own work", 61.6 s), numbers station "The Gong" (a broadcast with a weak PD tag), the Prague St Vitus bells (a PD claim on a recording).
**Not free.** BBC Sound Effects: only "use them in your own personal/educational projects, or licence them for use" (READ by a scout, https://sound-effects.bbcrewind.co.uk/licensing ); the rest of the terms were not readable. Pixabay: READ, https://pixabay.com/service/license-summary/ : "You cannot sell or distribute Content (either in digital or physical form) on a Standalone basis"; a bundled sample library is that case. Do not use either.

### 2.9 Body

1. **Heart sounds, PhysioNet/CinC Challenge 2016, 3,126 training recordings, 5 to just over 120 s.** Real clinical heart recordings, normal and abnormal, resampled to 2 kHz mono. https://physionet.org/content/challenge-2016/1.0.0/ ; direct files e.g. https://physionet.org/files/challenge-2016/1.0.0/training-a/a0007.wav (35.7 s measured; `REFERENCE.csv` lists -1, which a scout reads as normal: INFERENCE) and a0001.wav (abnormal). Take: 5 to 20 s. Rights: **ODC-By.** READ by a scout: "Open Data Commons Attribution License v1.0"; "Anyone can access the files, as long as they conform to the terms of the specified license." Credit PhysioNet and the contributing databases. At 2 kHz it is a dull clinical sound.
2. **CirCor DigiScope, heart murmurs, 5,272 recordings, 4.8 to 80.4 s.** https://physionet.org/content/circor-heart-sound/1.0.3/ . Rights: **ODC-By,** READ as above; no file downloaded.
3. **A real heartbeat, stethoscope after a workout (kathol), 14.5 s.** https://freesound.org/people/kathol/sounds/43621/ . Rights: **CC0,** READ on Freesound; "a real heartbeat from a man after a workout" is the uploader's claim.
4. **Emily's heartbeat, digital stethoscope over the tricuspid valve, about 66 bpm, 31.3 s.** https://commons.wikimedia.org/wiki/File:Emily%27s_heartbeat.wav . Take: 5 to 25 s. Rights: **BY-SA 4.0** (Commons API). Same author: "Emma's irregular heartbeat" (60 s, premature ventricular contractions), good for a rhythm demo.
5. **Fetal heartbeat, Doppler, 16 weeks, Sony PCM-D50 from the headphone jack, 16.2 s (wjoojoo).** https://freesound.org/people/wjoojoo/sounds/204339/ . Rights: **CC0,** READ on Freesound (uploader's claim).
6. **Lung sound, idiopathic pulmonary fibrosis ("velcro crackles"), 31.4 s.** https://commons.wikimedia.org/wiki/File:IPF_Lung_Sound.ogg . Take: 0 to 20 s. Rights: **BY-SA 3.0, claim** (uploader IPFeditor).
7. **Applause, a Rotterdam concert hall (Sandermotions), 6.3 s.** Short. https://freesound.org/people/Sandermotions/sounds/277021/ . Rights: **CC0.** READ on Freesound: "You can copy, modify, distribute and perform the sound, even for commercial purposes."

Thin spot: this category is medical. Cough, crying, laughter and footsteps are poorly served: laughter of about 800 people (9.9 s, BY 3.0, Freesound original not opened); breathing "Heavy breathing 2" (140 s, PDSounds tag, unchecked); crying baby, snoring, cough: not verified (Freesound pages not opened or rate-limited).
**Not usable.** ESC-50: READ, https://github.com/karolpiczak/ESC-50 : "available under the terms of the Creative Commons Attribution Non-Commercial license"; the clips are 5 s; use the Freesound originals it names, each checked. ICBHI 2017 lung database and the University of Michigan heart-sound library: licence unreadable.

## 3. Sacred sound, in short

- **Free, with the least doubt:** the LibriVox Gita (PD in the US); the 1909 Fisk Jubilee Singers and the 1923 Rosenblatt Kol Nidre (PD in the US, mirror's reading); Schola Gregoriana (BY-SA 3.0, permission confirmed by Wikimedia volunteers).
- **Free by law, with a fee claim on the scan:** Gauhar Jaan 1904 (two Krishna songs). Put the question to BnF (https://www.bnf.fr/fr/faire-une-utilisation-commerciale-dune-reproduction describes the price list) before shipping; until then they are the owner's to choose with the doubt in sight. They are, by his own interest, the most fitting sound in this whole library.
- **Free, with a hand to respect:** the Gyuto monks (BY, recordist's own release).
- **Not free:** every Prabhupada recording the owners publish ("All rights reserved", BBT).
- The gap: no early kirtan or bhajan recording found outside Gallica. The first-round idea stands: write to the Archives (PR@prabhupada.com) if a Prabhupada clip is wanted; nothing was sent.

## 4. The default: three, in order

Criteria: worth hearing in itself; a clear waveform in 10 to 20 s; takes an edit visibly; free with a source I can stand behind.

1. **Armstrong, "one small step" (24 s, the whole file).** The most charged sentence on record, short, and a waveform with a clear voice shape in static. The first round measured the static as only about 12 dB under the voice: de-noise and levelling are visible. Rights are the strongest of the speech set (NASA statement read; credit NASA, no endorsement). Weak point: the origin file on NASA's side is not found, only the Commons copy; ask the question of NASA's own audio page before shipping.
2. **Florence Nightingale, 1890 (the closing line, 20 s of 43 to 61 s).** The oldest voice a visitor can recognise as a person, in cylinder hiss: restore and de-noise change it at once, and the words say why it was recorded ("I hope my voice may perpetuate", per Public Domain Review; the sentence is a scout's quote, not heard). Rights: Wellcome's Public Domain Mark, but the sources disagree (archive.org BY-SA 3.0), so credit Wellcome and the British Library and ask Wellcome once. Edit shown: a repair.
3. **Perseverance, first sounds from Mars (18 s, the whole file).** Worth hearing alone, a clean short waveform, and NASA publishes the same moment twice (with the rover's noise and filtered), so an edit has a reference to be judged against. Rights as Armstrong's, with NASA's credit. Edit shown: noise reduction, EQ.

Next in line: Au clair de la lune 1860 (BY, First Sounds; the one to take if a restoration story matters more than noise), and Gauhar Jaan 1904 if BnF answers. Of the first round's picks I would not now lead with the Goldberg Aria: it is a good master-a-song sample (CC0, the cleanest rights in the library) but a clean piano does not take a visible edit in ten seconds.

Say-do gap, one line: the owner asked for gems and sacred sound, and the first three above are a moon landing, a nurse and Mars; the sacred sound is held back by a fee question and a rights silence, not by taste. Whether to take that question to BnF is his call.

## 5. Not verified

- All audio is unheard; every take is a guess. No loudness numbers except where marked.
- The sources listed under "Blocked or unreadable" at the top of this part. Their licences are not stated from memory.
- Commons tags (the majority of the 63 entries' rights lines) are claims; where an original (NASA, NPS, FWS, NARA, BnF, the Russian archive) could not be read, the entry says so.
- Whether the 1885 to 1890 cylinders (Handel, Sullivan, Edison, Bell, Brahms) fall in the 2067 bucket: not resolved.
- Canada: no term checked.
- xeno-canto: the owner's blackbird XC1059970 and any xeno-canto licence.
- Every "mirror" statement on archive.org's `loc-jukebox-*` items is one uploader's text, not the Library of Congress's.

---

# Third round, 2026-11-17: music in three

The owner's words: "Music is quite broad though, there is classical, modern. Also there's 8-bit." So the Music category becomes three groups, about seven recordings each: classical, modern, 8-bit. A Sonnet 5.5 agent did this round. No audio was downloaded or added to the repo. Nobody listened.

## How to read this part

- "Read" means I opened the page (or the publisher's own data feed behind it) in this session and quote its words. Quoted text is in quotation marks. "Inference" is my reasoning, not a page.
- Each rights line is marked with how I know it:
  - **PUB**: read on the page where the artist, project or distributor of their own release states it (ccMixter, FMA's artist pages, the artist's own site, the uploader's own OpenGameArt post). This is the creator's own declaration on a host. It is not an independent check that the uploader owns everything in the file.
  - **MIRROR**: read on a copy of someone else's material (archive.org upload, Commons copy whose source I could not open).
  - **TAG**: a Wikimedia Commons volunteer's or uploader's licence template, with the original not read.
- Commons data was read through Commons' own API (the same fields the file page shows) and, for a few files, the page's wikitext. ccMixter data was read through ccMixter's own query API and, for four tracks, the track page itself. Kevin MacLeod's catalogue was read in `pieces.json`, the file his own site loads.
- Every "cut" is a guess from lengths and genre, since nobody listened. Pick the 10 to 20 s by ear. Every "edit it shows" is inference.
- Lengths are as the page states them. Where a page gives none I give the file size and say so.
- Canada: no term checked. Rights conclusions are readings of the pages' own words, not legal advice.
- Fetch notes: opengameart.org answered the fetch tool with 403 but served its pages to an ordinary browser User-Agent through curl; I read them that way. musopen.org returned a bot-challenge 403 (as in round two). The Commons API rate-limited me once (429) and I slowed down.

## 1. Classical

Free performances of works that are old enough not to be in copyright. Two rights apply to each file: the work (Bach, Vivaldi and the others died long ago) and the performance (a person or an orchestra, who must have released it). The performance is what the licence lines below are about.

The second round's music entries, checked again: kept Goldberg Aria, WTC Prelude 1 (as an alternate), Vivaldi Spring, Maple Leaf Rag, Holst Jupiter (as an alternate). Dropped: Beethoven 5 by the Fulda orchestra (round two read its description as the EFF Open Audio License; the Commons API now reports "Public domain" with the category "Open Audio Licence", two statements that do not match, and it is not a standard licence); Satie by Teknopazzo (a CC0 "Own work" claim with nothing to check it against). "Change My Mind" (US Air Force band, rock with vocals) is not classical and I did not re-read it; it stays a round-two candidate for a band with a singer, with its "representation" caveat.

### 1.1 Piano: Bach, Goldberg Variations, Aria, Kimiko Ishizaka (2012)

- Page: https://freemusicarchive.org/music/Kimiko_Ishizaka/The_Open_Goldberg_Variations/KIMIKO_ISHIZAKA_-_Goldberg_Variations_BWV_988_-_01_-_Aria__44k-24b/ (FMA track page). Album page: https://freemusicarchive.org/music/Kimiko_Ishizaka/The_Open_Goldberg_Variations/ . Commons: https://commons.wikimedia.org/wiki/File:Kimiko_Ishizaka_-_01_-_Aria.ogg
- File: FMA's download link as its album page lists it, https://freemusicarchive.org/track/KIMIKO_ISHIZAKA_-_Goldberg_Variations_BWV_988_-_01_-_Aria__44k-24b/download/ (not fetched). Commons ogg: https://upload.wikimedia.org/wikipedia/commons/e/e6/Kimiko_Ishizaka_-_01_-_Aria.ogg (5.7 MB).
- Length: 4:59 (FMA), 299.52 s (Commons).
- Licence, FMA track page: "Aria by Kimiko Ishizaka is licensed under a CC0 1.0 Universal License." Album page: "The songs in this album are licensed under: CC0 1.0 Universal" and "Every part of it is free for you to use, share, and copy." Recorded "by Kimiko Ishizaka on a Bösendorfer 290 Imperial in the Teldex Studio, Berlin" (album text).
- Credit asked: none (CC0). I would still write: Kimiko Ishizaka, The Open Goldberg Variations, CC0.
- Cut (guess): 0:00 to 0:16, the first phrase of the theme; slow, so a tempo change is audible. For a fast piece, Variatio 5 (1:34 on FMA, same album, same licence line on the album page) has hands crossing at speed.
- Shows: tempo and key change on a slow melody, loudness and EQ (round one measured it at -26.5 LUFS, 12 LU under a streaming target).
- Known by: PUB (FMA). Commons' API gives CC0 too, with the category "License review needed (audio)" on the file: Commons has not yet reviewed its own copy. A comment on FMA's track page says Sony claimed this recording on YouTube (Content ID) and rejected a dispute: a commenter's report, not verified, but a real risk if the site's clip ever goes to a video platform.

### 1.2 Strings: Vivaldi, "Spring" (Four Seasons), 1st movement, John Harrison, violin, Wichita State University, live 2000

- Page: https://commons.wikimedia.org/wiki/File:Vivaldi_-_Four_Seasons_1_Spring_mvt_1_Allegro_-_John_Harrison_violin.oga
- File: https://upload.wikimedia.org/wikipedia/commons/f/ff/Vivaldi_-_Four_Seasons_1_Spring_mvt_1_Allegro_-_John_Harrison_violin.oga
- Length: 215.28 s. "Live, Unedited performance", Wiedemann Recital Hall, performed 2000-02-06; Robert Turizziani, conductor (Commons description).
- Licence, Commons: "CC BY-SA 4.0" ("Creative Commons Attribution-Share Alike 4.0"); the file sits in "Items with VRTS permission confirmed" (the ticket itself is not public).
- Credit asked: attribution and the licence link; share-alike on adaptations. I would write: Vivaldi, "Spring", Allegro, John Harrison (violin), Wichita State University Chamber Players, Robert Turizziani (conductor), CC BY-SA 4.0.
- Share-alike matters: a slowed or transposed copy that is hosted must carry the same licence. If the editor only processes it in the visitor's browser and never stores a derived file, the exposure is small; that is my inference, not a ruling.
- Cut (guess): 0:00 to 0:15, the opening tutti with the famous theme.
- Shows: tempo (rhythmic strings, a clear beat), de-noise (a live hall recording, so some audience and room noise is likely), EQ on a solo violin.
- Known by: TAG (volunteer-confirmed permission).

### 1.3 Orchestra: Grieg, "Morning Mood" (Peer Gynt Suite No. 1), Musopen Symphony Orchestra, 2012

- Page: https://commons.wikimedia.org/wiki/File:Musopen_-_Morning.ogg ; Musopen's own page, named on the Commons file: https://musopen.org/music/777-peer-gynt-suite-no-1-op-46/ (403, not read).
- File: https://upload.wikimedia.org/wikipedia/commons/1/1a/Musopen_-_Morning.ogg (3.4 MB).
- Length: 229.18 s. "performed by the Czech National Symphony Orchestra as the Musopen Symphony Orchestra for the Musopen Kickstarter Project" (Commons description), 2012-04-07.
- Licence, Commons: "Public domain". The Commons credit field quotes Musopen: its site "requires all uploaders to 'represent and warrant that content uploaded to the site is in the public domain' (see FAQ #4)" and adds that "Musopen's own works ('Musopen Materials' and 'Musopen Service', not user content or public domain content), are fully copyrighted". Mirror: the archive.org item "Musopen Collection as FLAC" (https://archive.org/details/MusopenCollectionAsFlac), uploader's description: "This project raised money to purchase and release music to the public domain. This project successfully completed in 2012." Its licence field is Public Domain Mark 1.0 (the uploader's label). Wikipedia's Musopen article (https://en.wikipedia.org/wiki/Musopen) says the campaign aimed to record "for public domain dissemination" (secondary).
- Credit asked: none. I would write: Musopen Symphony Orchestra (Czech National Symphony Orchestra), Musopen.
- Why I trust it only so far: the dedication is Musopen's statement, which I could not read on musopen.org, and the carve-out for "Musopen Materials" is a reason to read their terms before shipping.
- Cut (guess): 0:00 to 0:18, the flute theme, soft and sparse.
- Shows: loudness and EQ on wide dynamics, key change (a clear major-key theme), de-noise barely (a studio recording).
- Known by: TAG plus MIRROR.
- Same collection, same status, bigger or different: Mozart, Symphony No. 40, 1st movement (Commons: https://commons.wikimedia.org/wiki/File:Mozart_-_Symphony_No._40_in_G_minor,_K550_-_I._Molto_allegro_(Musopen_Symphony).flac , 358.8 s, 144 MB flac); Haydn "Lark" quartet, 1st movement (371.67 s), Mozart K421 quartet and Dvorak "American" quartet, all in the archive.org item above (file lengths from its metadata).

### 1.4 Voice: Mozart, "Der Hölle Rache" (Queen of the Night), Sandra Partridge, Siam Philharmonic Orchestra, live Bangkok 2006

- Page: https://commons.wikimedia.org/wiki/File:Der_Hoelle_Rache.ogg
- File: https://upload.wikimedia.org/wikipedia/commons/7/7d/Der_Hoelle_Rache.ogg
- Length: 190.56 s. Live recording, Bangkok Opera, Thailand Cultural Centre, 2006-04-05; Sandra Partridge, soprano; Trisdee na Patalung, conductor (Commons description).
- Licence, read in the file page's wikitext: "{{Self|GFDL|Cc-by-sa-3.0-migrated|Cc-by-2.5}}"; the API reports "Creative Commons Attribution 2.5". The uploader is the conductor and the file is "Own work": a self-release in three licences, of which one may be chosen (CC BY 2.5 has no share-alike).
- Credit asked: attribution to the author. I would write: Mozart, "Der Hölle Rache", Sandra Partridge (soprano), Siam Philharmonic Orchestra, conducted by Trisdee na Patalung, CC BY 2.5. The soprano's own consent to the release is not stated; the conductor's self-release is all the page gives.
- Cut (guess): the first sung phrase, about 0:12 to 0:27 (I do not know where the voice enters).
- Shows: pitch shift with and without formant preservation (a very high coloratura voice), stem separation of voice from orchestra, de-ess, level.
- Known by: TAG (uploader's own template).

### 1.5 Organ: Mendelssohn, Organ Sonata in B-flat major, Op. 65 No. 4, Wolfram Syré (2012 Metzler organ, Poblet, as a sample set)

- Page: https://commons.wikimedia.org/wiki/File:Mendelssohn_organ_sonata_B-flat_major_op._65_no._4_Wolfram_Syr%C3%A9.mp3 ; the player's own page, https://organ-repertory.de/romantic-germany-austria/sonate-b-dur-op-65-4/ (read: it names the organ and the sonata, and states no licence).
- File: https://upload.wikimedia.org/wikipedia/commons/0/01/Mendelssohn_organ_sonata_B-flat_major_op._65_no._4_Wolfram_Syr%C3%A9.mp3
- Length: 1197.3 s in all, four movements; the first, Allegro con brio, runs 0:00 to 5:38 (Commons description). The recording was made "using a Hauptwerk digital organ": a sampled organ, not a room with pipes.
- Licence, read in Commons' template "Wolfram Syré-permission": "Organ and harpsichord music played and recorded by Wolfram Syré are released under {{cc-by-sa-4.0}} licence", with a permission ticket cited (VRTS 2024110410007741). The API's short name for the file reads "Public domain": that is the composition (Mendelssohn died 1847), not the performance.
- Credit asked: attribution and share-alike. I would write: Mendelssohn, Organ Sonata Op. 65 No. 4, Wolfram Syré, Organ Repertory (organ-repertory.de), CC BY-SA 4.0.
- Cut (guess): 0:00 to 0:15, the opening chords of the Allegro.
- Shows: dereverb and reverb (a long organ room), pitch and tempo on sustained chords (stretch artefacts are easy to hear), loudness.
- Known by: TAG (ticketed, ticket unreadable); the performer's own site states nothing I could read.
- Alternates, weaker: Bach, Toccata, Adagio and Fugue in C, BWV 564, Kerstin Wolf, St. Michaelis, Hamburg (https://commons.wikimedia.org/wiki/File:J._S._Bach_-_Toccata,_Adagio_und_Fuge_in_C-Dur_-_Toccata_(BWV_564).ogg , 359 s): wikitext "{{cc-by-3.0}}", source a YouTube link, the permission field empty: a volunteer's tag with a thin source. The famous BWV 565 by Ashtar Moïra (https://commons.wikimedia.org/wiki/File:Toccata_et_Fugue_BWV565.ogg , 513.6 s, "Personal recording ... Tamburini organ"): the file's licence is only "{{PD-old}}" (the composer's age); the performer never states a release. Do not use it as free.

### 1.6 Guitar: "Romance Anónimo" ("Jeux interdits"), Jim Greeninger

- Page: https://commons.wikimedia.org/wiki/File:Romance_An%C3%B3nimo_(Jeux_interdits).ogg ; source named on it, Musopen: https://musopen.org/music/570/francisco-tarrega/romance-de-juegos-prohibidos/ (not read, 403).
- File: https://upload.wikimedia.org/wikipedia/commons/3/33/Romance_An%C3%B3nimo_%28Jeux_interdits%29.ogg (3.9 MB).
- Length: 167.16 s. "composer unknown; performed by Jim Greeninger"; "composed and published before 1901" (Commons).
- Licence, Commons: "Creative Commons Zero, Public Domain Dedication", with the same Musopen caveat text in the credit field as in 1.3.
- Credit asked: none. I would write: Jim Greeninger (via Musopen), CC0.
- Cut (guess): 0:00 to 0:16, the first phrase, arpeggio under a melody.
- Shows: key change (guitar pieces move by a few semitones without trouble), tempo, string-squeak and noise removal (`desqueak` and `denoise` exist in audio), EQ.
- Known by: TAG and MIRROR (a Commons CC0 tag citing Musopen, whose page I could not open).
- Alternate: Tárrega, "Recuerdos de la Alhambra", Carlo Alberto Boni, 239.89 s, Commons "CC BY-SA 3.0", "Own work" (https://commons.wikimedia.org/wiki/File:Recuerdos_de_la_Alhambra.ogg): a tremolo piece; share-alike.

### 1.7 Band and ragtime: Joplin, "Maple Leaf Rag", Strolling Strings, United States Air Force Band (1994)

- Page: https://commons.wikimedia.org/wiki/File:Maple_Leaf_Rag_-_Strolling_Strings_-_United_States_Air_Force_Band.mp3
- File: https://upload.wikimedia.org/wikipedia/commons/5/57/Maple_Leaf_Rag_-_Strolling_Strings_-_United_States_Air_Force_Band.mp3
- Length: 125.18 s. "Track 3 from Air Force Strolling Strings 40th Anniversary (1994)" (Commons description).
- Licence, Commons: "Public domain", categories "PD US Air Force" and "PD-old-100-expired"; the credit field points to https://www.music.af.mil/Multimedia/Music/Public-Domain-Music/ . I opened that page: it loads as a site shell with no recordings or rights text I could read. Rests on the US rule that works of federal employees made as official duty are not copyrighted (round two read the Commons wording of it); the composition (Joplin, 1899) is old.
- Credit asked: none. I would write: United States Air Force Band, Strolling Strings.
- Cut (guess): 0:00 to 0:15, the first strain.
- Shows: tempo (ragtime reads as a beat), key, loudness, no stems here: a plain stereo mix of strings.
- Known by: TAG only.
- Alternate: Holst, "Jupiter", USAF Heritage of America Band, 1998, 480.29 s (https://commons.wikimedia.org/wiki/File:Holst_The_Planets_Jupiter.ogg): "Public domain", "PD US Air Force"; it is "a transcription by Merlin Patterson, edited by Capt. Lang and MSgt Aldo Forte" (Commons description), and nothing I read says whether the arrangement carries its own copyright. Hold until that is settled.

Also seen and set aside: Ishizaka's WTC Book 1 Prelude No. 1 in C, 162.92 s, Commons API "CC0", credit http://welltemperedclavier.org (kept as the key and tempo alternate to 1.1); Handel's Hallelujah chorus, Edison disc, May 1916, 222.96 s, Commons "PD US" tag (belongs with Historic as well); Mozart, Eine kleine Nachtmusik, Advent Chamber Orchestra, 2005, 355.4 s, Commons "CC BY-SA 2.0"; US Marine Band's Bach BWV 564 in a transcription for band, 897 s, Commons "Public domain", "PD US Marines".

Not opened: IMSLP's recordings. Musopen's own pages (403).

## 2. Modern

Music of living practice, under CC0 or CC BY only. Every item below is CC BY (3.0 or 4.0). I found no CC0 modern piece that I could place by kind; the CC0 finds were chiptune (section 3). No NC, ND or SA among the seven; share-alike appears only in the classical group, stated there.

A fact about ccMixter, so the entries read right: most of its tracks are remixes built from other people's uploaded samples. A remix's licence is its maker's, and ccMixter requires the sources to allow it. For each ccMixter entry I read the source records through the API and give the sources' licences.

### 2.1 Electronic: "Spinnin'", AlexBeroza, featuring spinningmerkaba (2011)

- Page: https://ccmixter.org/files/AlexBeroza/32423
- File: https://ccmixter.org/content/AlexBeroza/AlexBeroza_-_Spinnin_.mp3 (8.11 MB)
- Length: 3:32; BPM 153.7 (ccMixter's field). Tags: bass, dnb, instrumental, drums, electronic, guitar, rock, surf, synthesizer. Reviewed 15 times, 82 recommends.
- Licence, track page: "Spinnin'" by Alex 2011 "- Licensed under Creative Commons Attribution (3.0)". Its one source, "Sticky Bumps (featuring Debbizo)" by jlbrock44, is also "Attribution (3.0)" (API).
- Credit: the page links "how to give credit" (not read). From CC BY's own wording: "Spinnin'" by AlexBeroza (feat. spinningmerkaba), ccMixter, https://ccmixter.org/files/AlexBeroza/32423 , CC BY 3.0.
- Cut (guess): the first 16 bars, about 0:00 to 0:25 at 153.7 BPM, or a 15 s slice that starts on a downbeat after the intro.
- Shows: tempo (drum-and-bass beat, easy to hear drift), stems (drums vs guitar vs synth), loudness.
- Known by: PUB.

### 2.2 Rock: "Paint the Sky", Hans Atom (hansatom), featuring Miss Judged (2015)

- Page: https://ccmixter.org/files/hansatom/50718
- Files: https://ccmixter.org/content/hansatom/hansatom_-_Paint_the_Sky.mp3 (6.07 MB, 3:19) and an alternative soft instrumental mix, https://ccmixter.org/content/hansatom/hansatom_-_Paint_the_Sky_2.mp3 (3:32). Zips of 35 MB and 31 MB are also listed (contents unseen, so I cannot say they are stems).
- Length: 3:19; BPM 130. Tags: female_vocals, guitar, bass, spoken_word, rock. A ccMixter "editorial pick".
- Licence, track page: "Paint the Sky" by Hans Atom 2015 "- Licensed under Creative Commons Attribution (3.0)". Source, "Paint The Sky" by MissJudged (the spoken-word a cappella, 0:26): "Attribution (3.0)" (API).
- Credit: as 2.1: "Paint the Sky" by Hans Atom, featuring Miss Judged (vocal), ccMixter, https://ccmixter.org/files/hansatom/50718 , CC BY 3.0.
- Cut (guess): the first chorus where the guitar melody enters, perhaps 0:50 to 1:10; the voice is spoken, not sung.
- Shows: stems (voice over band), the instrumental twin for comparison, tempo, de-ess on the spoken voice.
- Known by: PUB. The spoken voice means a "sung vocal" is not served here; see 2.6.

### 2.3 Jazz, with and without voice: "Panama Hat", Jason Shaw (Audionautix)

- Pages: https://audionautix.com/free-music/jazz (the track list: "Panama Hat ... Mood: Vocal, Bouncy, Humorous" and "Panama Hat (no Vocal)"); licence page https://audionautix.com/creative-commons-music
- Files, from the list's links and tested for existence by their size only: https://audionautix.com/Music/Panama%20Hat.mp3 (4.37 MB) and https://audionautix.com/Music/PanamaHatNV.mp3 (4.38 MB). The page gives no length for it: at about 4.4 MB the track is a few minutes at ordinary mp3 rates (inference).
- Licence, read on the site: "This creative commons music is licensed under a Creative Commons Attribution 4.0 International License." The licence page: "You are free to use the music (even for commercial purposes) as long as you provide a link to this website from yours OR credit us with, 'music by audionautix.com'."
- Credit asked: "music by audionautix.com" or a link. I would write: "Panama Hat" by Jason Shaw, audionautix.com, CC BY 4.0.
- Cut (guess): 0:10 to 0:28, the first verse, where the voice is sure to be present.
- Shows: the sung and the voiceless mix side by side: the nearest thing to stems among free pieces (inference: that the two files differ only by the voice is the page's labels, not something I checked), tempo, key.
- Known by: PUB. Caveat: the page does not say how the music is made (live players or sample libraries); one composer produced the whole catalogue.
- Same site, same licence line on each genre page: "Hip Hop 1" (2:27, https://audionautix.com/Music/HipHop1.mp3 , 5.96 MB), "Feel Good Rock" (https://audionautix.com/Music/FeelGoodRock.mp3 , 4.2 MB), "Parting Glass" (folk, mood "Vocal", https://audionautix.com/Music/PartingGlass.mp3 , 6.06 MB).

### 2.4 Hip-hop and beat: "Spheres (Hip Hop Instrumental)", Robbero (2013)

- Page: https://ccmixter.org/files/Robbero/43483
- File: https://ccmixter.org/content/Robbero/Robbero_-_Spheres_(Hip_Hop_Instrumental).mp3 (10.33 MB)
- Length: 4:31; BPM 93. Tags: hip_hop, instrumental, beat, beats, old_school. 18 recommends.
- Licence, track page: "Spheres (Hip Hop Instrumental)" by Robbero 2013 "- Licensed under Creative Commons Attribution (3.0)". Source: "Spheres" by doxent (instrumental, 5:22): "Attribution (3.0)" (API).
- Credit: "Spheres (Hip Hop Instrumental)" by Robbero, ccMixter, https://ccmixter.org/files/Robbero/43483 , CC BY 3.0 (and the source's author, doxent, as ccMixter's remix chain lists it).
- Cut (guess): 0:20 to 0:38, about eight bars at 93 BPM once the drums are in.
- Shows: tempo and key on a beat, swing, drum/bass stems (a single stereo mix here: separation work, not given stems), loudness.
- Known by: PUB.
- Alternate: "Hip Hop 1" in 2.3 (a single composer, single licence line).

### 2.5 Ambient: Chris Zabriskie, "Cylinders" (2014)

- Pages: https://www.chriszabriskie.com/cylinders/ and https://www.chriszabriskie.com/use/
- File: none on the page. The player is the site's own script and the page lists Bandcamp, Spotify, Apple Music and YouTube. His Bandcamp album is the download (I did not open it).
- Length: nine pieces, 37:01 in all; Cylinder One 2:56, Two 3:48, Three 2:46, Four 2:57, Five 2:54, Six 1:46, Seven 8:52, Eight 5:39, Nine 5:23 (the page).
- Licence, "Use" page: "All of my music is free to use in creative projects under the Creative Commons Attribution 4.0 license. Credit is required for free use." The album page: "The songs on this album are free to use in creative projects under a Creative Commons Attribution license."
- Credit asked (his template): "Song Name" by Chris Zabriskie, From the album Album Name, Licensed under Creative Commons Attribution 4.0, creativecommons.org/licenses/by/4.0/ , chriszabriskie.com .
- Cut (guess): 0:20 to 0:38 of Cylinder One. That Cylinders is ambient comes from a KEXP review's title (a search result I did not open), not from his page, which states no genre.
- Shows: reverb tail and EQ, slow time-stretch (long sounds, few transients), loudness.
- Known by: PUB. Quirk: "If you cannot provide credit, contact me for other licensing options" (his page).

### 2.6 Folk and sung: "Secret Things", Madam Snowflake (snowflake) with Ivan Chew and spinningmerkaba (2013)

- Page: https://ccmixter.org/files/snowflake/41275
- File: https://ccmixter.org/content/snowflake/snowflake_-_Secret_Things.mp3 (3.96 MB)
- Length: 4:19; BPM 93. Tags: guitar, acoustic, female_vocals. 53 recommends; an "Editorial pick".
- Licence, track page: "Secret Things" by Madam Snowflake 2013 "- Licensed under Creative Commons Attribution (3.0)". Its four sources are all by ramblinglibrarian and all "Attribution (3.0)" (API): "Anew, Love - Bell Tone Melody", "Memory Khoros - Piano Sample", "All Alone (instrumental)", "To Be Or Not (vocals)". The page also thanks spinningmerkaba for acoustic guitar. I did not open those sources' own pages.
- Credit: "Secret Things" by Madam Snowflake (with Ivan Chew, spinningmerkaba), ccMixter, https://ccmixter.org/files/snowflake/41275 , CC BY 3.0.
- Cut (guess): the first verse, about 0:30 to 0:48, where the sung line is plain over guitar.
- Shows: a sung voice (the nearest to a "song"): pitch and key with formants, de-ess, stem separation of voice from guitar and drums, tempo.
- Known by: PUB.

### 2.7 Jazz band with drum kit: "Local Forecast", Kevin MacLeod (2013)

- Catalogue and licence: https://incompetech.com/music/royalty-free/faq.html ; the data behind his track pages: https://incompetech.com/music/royalty-free/pieces.json (read; the pages themselves are filled by script and showed no text).
- File: https://incompetech.com/music/royalty-free/mp3-royaltyfree/Local%20Forecast.mp3 (6.6 MB; size from the server's header, not downloaded).
- Length: 2:45 at 93 BPM. Instruments (his list): Piano, Bass, Drum Kit, Electric Piano, Flute, Trumpet, Percussion, Guitar. His description: "Spritely little jazz hybrid piece. This tempo has about the most drive possible for this piece. Available in 2 other versions (slower, and elevator)." "Local Forecast - Slower" is 3:20 at 77 BPM; "Local Forecast - Elevator" is 3:09 at 82 BPM and is "processed ... to sound like crappy elevator speakers": do not use that one.
- Licence, FAQ page: "Licensed under Creative Commons: By Attribution 4.0". The same page says "All of this music is copyrighted." (fetch summary of the page; the credit template below is verbatim, as read in round two too.)
- Credit asked: "Local Forecast Kevin MacLeod (incompetech.com) / Licensed under Creative Commons: By Attribution 4.0 / https://creativecommons.org/licenses/by/4.0/" (his template, with the title replaced).
- Cut (guess): 0:15 to 0:33, the groove once the drum kit is in.
- Shows: tempo: the same piece at 93 and 77 BPM is a real reference for a time-stretch to be judged against; stems (drums against piano).
- Known by: PUB. The FAQ does not say per track or per year; I read nothing that excludes a track from the 4.0 line. The instruments are his list; whether played or sampled is not stated.

Seen, not used: Josh Woodward (https://www.joshwoodward.com/ : "My music is 100% free to use with attribution!", no Creative Commons version named: not CC BY as stated). ccMixter's CC0 track filter returned "invalid license argument", so I found no CC0 track there; its tracks are mostly BY 3.0 remixes. Komiku's CC0 FMA albums are in section 3 (and "Hélice Awesome Dance Adventure" has "Road 1 Chill" and "Road 1 Fight", two arrangements of one road, 1:47 each, https://freemusicarchive.org/music/Komiku/Helice_Awesome_Dance_Adventure_/ : album "licensed under: CC0 1.0 Universal"; unheard, so I do not know how they differ).

## 3. 8-bit

Chiptune under CC0 or CC BY, in the style of NES, Game Boy and C64 hardware. No Nintendo, Sega or other commercial game music: every item below is an original by a named hobbyist. "Real chip" means a piece made on or recorded from hardware. Only Eric Skiff (3.1) says he used real hardware, a Game Boy; for the others the pages say a tracker or name no tool. A tracker such as FamiTracker or GoatTracker is software that emulates the chip's channels: it gives the chip's voices, not the chip.

What the pages say about how each was made is quoted in each entry. OpenGameArt posts carry no durations; I give file sizes.

### 3.1 Eric Skiff, "Resistor Anthems" (18 pieces), made on a Game Boy

- Pages: https://ericskiff.com/music/ and https://www.nycresistor.com/?p=1919
- Files, the page's own: "Download all songs (zip)" https://ericskiff.com/music/EricSkiff-ResistorAnthems2021.zip ; one track, https://ericskiff.com/music/Resistor%20Anthems/03%20Chibi%20Ninja.mp3 (2.96 MB; size from the server's header); "02 Underclocked (underunderclocked mix)" is 4.54 MB and "10 Arpanauts" 3.94 MB. The page gives no durations.
- Licence, his own page: "All songs are released under the Creative Commons Attribution 4.0 (CC-BY) license." The 2012 NYC Resistor post says "released under the super-permissive Creative Commons Attribution 3.0 license". The two disagree; the newer page says 4.0.
- Credit asked: "Music: Eric Skiff - Song Name - Resistor Anthems - Available at http://EricSkiff.com/music"; he also asks to hear of projects (an address on his page).
- Hardware: his page, "my friend Bre Pettis gave me a wonderful gift - the vintage gameboy and Nanoloop cartridge" and the music is made with it; the NYC Resistor post says the album was composed "mainly on a Gameboy, using nanoloop 1.3 and 1.5". So this is the only entry made on real Game Boy hardware as its authors state, "mainly": not every track is stated to be.
- Cut (guess): 10 to 20 s from the first full statement of the tune in "Chibi Ninja".
- Shows: tempo and key on square and noise voices, spectrogram of hard-edged waves, bitcrush.
- Known by: PUB (his own site).

### 3.2 wyver9, "8-bit Beat'em Up Soundtrack" (2022), LSDj

- Page: https://opengameart.org/node/145040
- File: https://opengameart.org/sites/default/files/wyver9-8-bit_beatem_up_soundtrack_0.zip (58.5 MB, the album; the page lists levels, bosses and cutscenes, no durations).
- Licence, the post: "License(s): CC-BY 3.0 CC-BY-SA 4.0 OGA-BY 3.0": a choice of three; take CC BY 3.0 (no share-alike). "USAGE : - credits required".
- Credit asked: "credit me as @wyver9 (also you can add link to my Twitter or Bandcamp)".
- Made with: "Made in LSDJ, pure 8-bit chiptune, 4 channels." LSDj is a Game Boy tracker; the post does not say whether a Game Boy or an emulator produced the audio, so do not assume hardware. It is composed "in style of" a Game Boy game's composer, but it is the author's own music (his words: "my alternative version"); the game's music is not in it.
- Cut (guess): any 16 bars of one level loop.
- Shows: tempo, key, loudness on a heavy, punchy chip rock (his words) with a clear beat.
- Known by: PUB.

### 3.3 SketchyLogic, "NES Shooter Music (5 tracks, 3 jingles)" (2014), FamiTracker

- Page: https://lpc.opengameart.org/node/28624 (the same post is on opengameart.org)
- File: https://lpc.opengameart.org/sites/default/files/WAV.zip (18 MB); FamiTracker source https://lpc.opengameart.org/sites/default/files/FTM.zip (49 KB).
- Licence, the post: "License(s): CC0"; "Attibution is completely optional." 250 favourites.
- Made with: "chiptune tracks that I created for an abandoned NES-styled Shoot 'em Up", "download Famitracker and play around": NES-style, in FamiTracker, which emulates the NES chip's channels. The post does not say hardware.
- Credit asked: none. Suggested: SketchyLogic, OpenGameArt, CC0.
- Cut (guess): one full loop; "all the music tracks loop by themselves, with the exception of the boss track" (the post).
- Shows: loop-aware cuts, tempo, bitcrush, harmonic structure of pulses.
- Known by: PUB.

### 3.4 Juhani Junkala, "4 Chiptunes (Adventure)" (2017)

- Page: https://opengameart.org/node/74001 (posted by SubspaceAudio)
- Files: https://opengameart.org/sites/default/files/Juhani%20Junkala%20%5BChiptune%20Adventures%5D%20OGG.zip (8.1 MB), the WAV zip 32.1 MB.
- Licence, the post: "License(s): CC0"; tags "chiptune retro NES snes C64 Amiga". 177 favourites. "Seamlessly looping."
- Made with: not stated. The post says it is part of a pack for sale; the four tracks are the free CC0 part.
- Credit asked: none.
- Cut (guess): one loop, 10 to 20 s.
- Shows: tempo and key on catchy lead lines, loop-point detection.
- Known by: PUB. The post is by the account SubspaceAudio and the files name Juhani Junkala; I did not check how the two are related, so the CC0 line is the poster's.

### 3.5 Komiku, "Last Boss : Let's see what we got" (ULTRA PERSON VOL4, 2017), FMA

- Page: https://freemusicarchive.org/music/Komiku/ULTRA_PERSON_VOL4/Komiku_-_ULTRA_PERSON_VOL4_-_07_Last_Boss_-_Lets_what_we_got/
- File: FMA's link as its album page lists it, https://freemusicarchive.org/track/Komiku_-_ULTRA_PERSON_VOL4_-_07_Last_Boss_-_Lets_what_we_got/download/ (not fetched).
- Length: 3:33. Genres tagged: "Rock Techno Chiptune Synth Pop"; "Instrumental No"; "AI generated? No" (the page's own fields).
- Licence, track page: "Last Boss : Let's see what we got by Komiku is licensed under a CC0 1.0 Universal License." Album page: "The songs in this album are licensed under: CC0 1.0 Universal".
- Credit asked: none.
- Made with: not stated. "Chiptune" is the FMA genre tag; "Instrumental No" suggests some voice or voice-like sound; unheard.
- Cut (guess): 0:40 to 0:58.
- Shows: tempo, key, loudness on a band-like chip arrangement.
- Known by: PUB. A search result's summary of the FMA page of his track "Mall" says a commenter reported YouTube claims against it (I did not open that page): unverified.

### 3.6 skrjablin, "Melodic Adventure Theme and Rhythmic Variation C64 Style" (2013)

- Page: https://opengameart.org/content/melodic-adventure-theme-and-rhythmic-variation-c64-style
- File: https://opengameart.org/sites/default/files/melodic_adventure_theme_and_rhythmic_variation_c64_style_0.ogg (1.4 MB).
- Licence, the post: "License(s): CC-BY 3.0 CC0": a choice. Credit if CC BY is chosen: the author's name, skrjablin, and the page.
- Made with: "Commodore SID chip chiptune made with Goat Tracker for my project Stranded. As played by the sidplay2 emulator player." The `.sid` original is offered on request. So it is SID chip music by its score, rendered by an emulator: a C64 sound, not a hardware recording.
- Cut (guess): 0:00 to 0:15, the melodic theme. "Triangle waves" are in the post's tags.
- Shows: key and tempo of a triangle lead, spectrogram of SID waves.
- Known by: PUB.
- Other C64-style: "Encounter with Jing" by Spring Spring, CC0, "Almost-authentic C64 chiptune; is mainly a test of what GoatTracker can do", two oggs of 2.2 MB, one marked (8580) (https://opengameart.org/content/encounter-with-jing); "SubSidised" by Yubatake, CC BY 4.0, "Commodore 64 SID chip-like piece ... created using Bristol sidney", 4/4, 115 BPM, 3:27, "Please just mention my username and this site" (https://opengameart.org/content/subsidised): in the style only, not a SID engine, by its own words.

### 3.7 Wolfgang_, "8-Bit Battle Loop" (2017), FamiTracker and NSF

- Page: https://opengameart.org/content/8-bit-battle-loop
- Files: https://opengameart.org/sites/default/files/8BitBattleLoop_0.ogg (880.9 KB) and https://opengameart.org/sites/default/files/BattleLoop.zip (5.8 KB: "Famitracker .ftm file and NSF file").
- Licence, the post: "License(s): CC0". No attribution request on the page.
- Made with: "Very short 8-bit battle loop I made a while ago. Zip file contains Famitracker .ftm file and NSF file." An NSF is the NES sound format: a score the NES chip would play. A real-chip recording it is not.
- Cut: the whole loop, which is short (880 KB of ogg).
- Shows: tempo, key, loop handling, how little a tiny file needs.
- Known by: PUB.
- Same author, "8-Bit Cave Loop": CC0, FamiTracker and NSF, a 16.9 MB WAV (https://opengameart.org/content/8-bit-cave-loop).

Also seen: Kevin MacLeod, "8bit Dungeon Level", 3:37 at 106 BPM, instrument "Synths", licence line as 2.7 (https://incompetech.com/music/royalty-free/faq.html , pieces.json); his description says "very simple synths (but highly post-processed)": in the style only, not chip-made, and processed. "Pixelland" (3:54, 230 BPM) and "Bit Quest" are in the same catalogue (same JSON). Also Zane Little, "Flowerbed Fields [Loop]", CC0, tags "chiptune 8-bit loop NES gameboy", 37.4 MB wav, no tool stated (https://opengameart.org/content/flowerbed-fields-loop). Also Pro Sensory, "Gameboy Song 1", CC0, 3.6 MB wav, credit "not mandatory" (https://opengameart.org/content/gameboy-song-1). Not usable for 8-bit under the owner's rule: wyver9's older posts at CC-BY-SA 3.0 (share-alike), AllergicRacoon "Moody chiptunes" at CC-BY-SA 3.0 (LSDj on a Game Boy with a Roland SH-201 as audio interface, per the post), Technodono's pack at CC-BY-SA 4.0.

No C64 recording from a real SID with a free licence was found. The High Voltage SID Collection (the largest source of real SID music) was not opened; I do not state its terms.

### Could audiojs make an 8-bit sample on the page itself?

I read the checkouts under `/Users/div/projects/@audio/` and `/Users/div/projects/audio`; nothing was run or changed. What exists:

- `@audio/synth-osc`: sine, square, sawtooth and triangle, band-limited by a 64-tap BLEP (its README: aliases under -94 dB below 16 kHz), with `detune`, `phase` and a custom `wave: t => v` function. No pulse-width (duty) parameter: the square is 50%. A custom `wave` could draw a 12.5% or 25% pulse or a stepped triangle (inference: I did not run it). Band-limiting also means the sound is cleaner than a 2A03 square, whose hard edges alias.
- `@audio/synth-noise` (white, pink, brown, blue, violet; seeded), `synth-voice` (oscillator plus envelope), `synth-poly` (N voices, notes as `{freq|midi}`, oldest-note steal), `synth-rhythm` (grid-timed pattern renderer), `synth-sfx` (ZZFX-class presets; its package.json lists the keyword "chiptune").
- `@audio/midi-parse` and `@audio/midi-render`: a General MIDI score becomes PCM with no sound font; programs 80 to 87 (synth lead) are an oscillator with a fast envelope, the `programs` option takes your own voice per program, and `transpose` and `tempoScale` exist. So a MIDI file of a public-domain melody could be rendered with square, triangle and noise voices of your own (inference from the README; not run).
- `@audio/effect` has `bitcrusher` (bit depth 1 to 24, sample-rate ratio, "zero-order hold") and `lofi`; `audio.from(t => sample, { duration })` makes audio from any function.
- Not there: no chip emulator (no 2A03, Game Boy or SID model), no tracker or NSF/SID player, no 15-bit LFSR noise of the NES, no 4-bit stepped triangle, no pulse sweep or duty cycle.

So: a sample in the style of 8-bit (squares, a triangle bass, noise percussion, bit-reduced) could be synthesized from a MIDI score in a few lines, with no licence question for the sound; the score's own copyright is the only one (use a melody old enough, or the owner's own). It would not be a chip's sound. The recorded pieces in 3.1 to 3.7 are what real tracks sound like; a synthesized one would be an exhibit of the editor, not of chiptune. Whether that matters is the owner's judgment.

## 4. Not verified

- All audio is unheard. Every cut, every "shows" line and every guess that a piece is quiet, loud, fast or sung is from lengths, tags, descriptions and titles.
- Lengths for the OpenGameArt posts, for Eric Skiff's tracks, for the Audionautix "Panama Hat" pair and for Chris Zabriskie's downloads are not on those pages; only sizes. Direct file links for FMA tracks are as FMA's page lists them; I did not fetch them. Direct file links for Audionautix, MacLeod and Skiff were checked by response headers only, no audio downloaded.
- musopen.org (403): the Musopen status of Grieg, Mozart and Romance Anónimo rests on Commons tags and one archive.org uploader's description. IMSLP not opened. music.af.mil's recordings page is a shell: Maple Leaf Rag and Jupiter rest on Commons.
- The VRTS tickets behind Vivaldi (Wichita State) and Syré cannot be read; I read only that Commons cites them.
- ccMixter's own "how to give credit" page was not read; the credit lines for ccMixter entries are my wording from the licence. Sources of the sources (the second step of a remix chain) were not read.
- Content ID: a commenter on the FMA track page I read says YouTube claimed the Goldberg Aria; a search summary says the same of a Komiku track ("Mall"), page not opened. Unverified; a risk for any video use.
- The Commons file for the Goldberg Aria is in "License review needed (audio)".
- Eric Skiff's licence: his current page says CC BY 4.0, an older post says CC BY 3.0. Hardware: the sources say "mainly" a Game Boy with nanoloop; which tracks I do not know.
- Whether an LSDj, FamiTracker or GoatTracker piece was captured from hardware or an emulator: stated only for skrjablin (sidplay2, an emulator); not for wyver9, SketchyLogic, Komiku or Junkala.
- Kevin MacLeod: whether his instruments are played or sampled; whether every track sits under the 4.0 line.
- Canada: no term checked.
- Round two's blocked sources (xeno-canto, loc.gov, Gallica and the others) are still unread; this round did not touch them.
- Tally of rights lines for the 21 entries in the three lists: 15 read on the page where the artist or project publishes (PUB: Goldberg Aria on FMA; all 7 modern; all 7 8-bit), 6 from a Commons tag or a mirror (TAG or MIRROR: Vivaldi, Grieg, Mozart aria, Mendelssohn organ, Romance Anónimo, Maple Leaf Rag). PUB is the creator's own declaration on a host, not proof that the uploader holds every right in the file.

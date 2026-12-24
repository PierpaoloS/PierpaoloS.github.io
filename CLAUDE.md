# CLAUDE.md — Project handoff / onboarding

> This file is read automatically by Claude Code at the start of every session. It is the single
> source of truth for continuing this project on a new account/machine. It replaces the per-account
> memory notes from the original account (those live in `~/.claude/projects/...` and do **not**
> travel with the git repo — everything essential has been folded in here).
>
> No secrets are stored in this file (it may be in a public repo). See **§8** for what must be
> copied over manually (keystore, APK project folder).
>
> **Companion log — [`Claude_word.md`](Claude_word.md):** a committed, full chronological record
> of *everything done* in this project (including across the `Revive-Website` and
> `backup-sito-vecchio` forks). This `CLAUDE.md` says *how* the app is built and *how* to work;
> `Claude_word.md` is the *history of what was done*. **Read it at session start, and after ANY
> change to the project update it** (add a timeline entry + refresh its "current state") and
> commit it alongside your changes. Keep both files current.

---

## 1. What this repository is

This is **`PierpaoloS.github.io`** — the owner's personal GitHub Pages site (user: Pierpaolo,
GitHub **PierpaoloS**). It is a **static site**, served at **https://pierpaolos.github.io**, with
**two independent things at one domain**:

| URL | What |
|-----|------|
| `/` (domain root) | **Portfolio** — the owner's personal/CV website, fully redone on 2026-12-22 (`index.html` + `assets/`), see **§13**. |
| `/kotoba/` | **Kotoba Swipe** — a single-file vanilla-JS Japanese-learning PWA. This is where ~all active development happens. |
| `/kotoba-watchface/` | Source of the **Amazfit Bip 6 watchface** (Zepp OS project, not a web page) — see §12. |
| `/sticker/` | **Sticker Wall** — a separate single-file prototype (`sticker/index.html` + `Muro.jpg`) written by the owner: a 3D wall where you create and place stickers (1 casella = 1 €, simulated). Fully independent of Kotoba (no links between them); not in the Kotoba TWA scope. Has a phone layout (`@media (max-width:560px)` wraps the bottom `#bar`). Formats up to 4 in a row + squares 2×2 / 3×3 (`FORMATS`); shape `none` = only the text/drawing, die-cut with a white rim (`cutoutLayers()`); Flow: **＋ Aggiungi sticker** → tap a free cell (`enterPlacing`/`tryPlace`) → camera zooms on it (`focusDesign`, zoom up to `Z_DESIGN`) and the **`#studio` panel** opens (right side on PC, bottom sheet ≤760px) with tabs Forma/Disegno/Testo/Usura/Posa; the sticker is drawn **directly on the wall** (live element `.sticker.live`, pointer mapped by `designPoint()`), and **Paga** (simulated) confirms the place and attaches it. Rotation (`design.r`) and size (`design.s` 0.3–1) are in the Posa tab, always inside the paid cells (`fitInCells`). The saved art is the format box + border (`artRegion()`, not trimmed), so what you see while creating is what gets attached. Dark panels, pill buttons, zoom only by wheel/pinch. |

There is no build step, no framework, no bundler, no CI. You edit files and push; GitHub Pages
serves them directly. `.nojekyll` is present so Pages serves files as-is.

## 2. Who the owner is & working conventions (IMPORTANT)

- The owner is **Italian** and is **learning Japanese** (roughly GENKI lesson 1–2 level). He uses
  the Kotoba app himself to study.
- **All communication is in Italian.** Reply in Italian. **All app UI text is in Italian.**
  **All git commit messages are in Italian** (see the git log for the established style, e.g.
  `Kotoba: toggle R per mostrare/nascondere il romaji...`).
- **Push flow:** commit locally, then **wait for the owner to explicitly say "Pusha"** (or
  "pusha tu" = "push it yourself") before running `git push`. Do **not** self-initiate pushes —
  historically an auto-mode classifier blocks unrequested pushes. When he says "pusha tu da solo",
  that is explicit permission to push directly that turn.
- **Branch:** work happens on **`main`** (that is both the working and default branch).
- **Commit attribution:** end commit messages with the Co-Authored-By line the session's
  attribution reminder gives you.
- The owner likes **custom study material** and quick, concrete UI tweaks. He verifies on his
  phone (the app is installed as a PWA / Android app).

## 3. The Kotoba app — architecture

**Everything is in one file: [`kotoba/index.html`](kotoba/index.html)** (~3450 lines): inline
`<style>` + inline `<script>`, plain DOM, no dependencies. Plus `manifest.webmanifest`,
`icon-192.png`, `icon-512.png`, `icon.svg` in the same folder.

- **PWA**: `manifest.webmanifest` (name "Kotoba Swipe", `start_url`/`scope` `./`, theme `#2B9FDA`).
  Installable; served over HTTPS by Pages.
- **SPA navigation**: a `screens` array + `show()` / `renderFor()` using the **History API**.
  ⚠️ **Gotcha:** there is a global JS variable `history` (the study-undo array), so the browser
  History API must always be called as **`window.history`**, never bare `history`.
  Current screens:
  ```
  ['home','hub','setup','study','done','list','cards','ripasso','build','draw','reading','stories','story','mixed','yoon','dict','calendar','quiz']
  ```
  The home shows only the **4 section cards** (Parole/Kana/GENKI/Date, ore e prezzi); tapping one opens the **`#hub`**
  screen (`openSection`/`renderHub`/`hubAction`, config in `const SECTIONS`) with that section's
  sub-exercises as `row-btn`s. All back arrows call `window.history.back()` (step back one screen,
  i.e. to the hub they came from) — the popstate handler re-renders. `studyClose`/done still go home.
- **Decks** (`prefs.deck`): `'w'` = Parole/words, `'kk'` = Kana, `'g'` = GENKI, `'c'` = Date, ore e prezzi.
  `activeDeck()` maps → `'w'` / `'kana'` / `'g'` / `'c'`. Kana items are tagged `d:'h'` (hiragana) or
  `d:'k'` (katakana).
- **State & persistence** (localStorage keys):
  - `kotoba-swipe-v1` — study status per card (`state.s`): each card id → `'k'` (la so / known),
    `'l'` (da ripassare / learning), `'h'` (mai vista / unseen), or unset (nuova / new).
  - `kotoba-swipe-prefs` — the `prefs` object (deck, group filter, direction, length, selected
    blocks/chapters/kana-groups, toggles…). Default:
    ```js
    {deck:'w', kk:'kana', group:'n', dir:'f', len:20, blocks:[], gch:[],
     kgroups:{h:KG_DEFAULT.slice(), k:[]}, readFmt:'all', buildDir:'r2h', showRo:true,
     writeScript:'h', lang:'it'}
    ```
    `writeScript` ('h'|'k') = hiragana/katakana for the Scrivi/Disegna exercises; `lang` ('it'|'en')
    = UI language (see §11). The `kkStartV1` migration enables katakana groups a/ka/sa/ta by default.
    `prefs` has one-time migration guards (e.g. `hExtV2`) — add a new guard when you change
    defaults, so existing users' saved prefs upgrade without clobbering their choices.
  - `kotoba-hard-v1` — cards marked "difficili" (see §5).
  - `kotoba-custom-v1` — user-created words/groups (see §4).
  - `kotoba-theme` — light/dark.
- **`buildItems()`** parses the raw template strings (below) into the `ITEMS[]` array plus
  `BLOCKS[]`, `WORDS`, `GENKI_CHAPTERS[]`. Called on load and after any custom-words edit.

## 4. The Kotoba app — content model

Content is authored as **raw template strings** parsed by `buildItems()`:

- **`RAW_WORDS`** — the vocabulary deck. Format per line: `kanji|hiragana|italiano|romaji?`
  (romaji optional; `romaji()` auto-transliterates kana when omitted). Organized by
  `@blocco` (macro-group → `BLOCKS`) and `#argomento` (topic). ~13 blocks, in order:
  1 Primi passi · 2 Al ristorante · 3 Numeri e soldi · 4 Presentarsi e famiglia · 5 In città ·
  6 Trasporti e direzioni · 7 Orari · 8 Giorni/stagioni/meteo · 9 Casa/oggetti/colori ·
  10 Azioni quotidiane · 11 Descrivere · 12 Tempo libero e shopping · 13 Corpo/scuola/lavoro.
- **`RAW_GENKI`** — the GENKI textbook deck (`d:'g'`), by `@chapter`. Chapters:
  **Lezione 1**, **Uso comune**, **Lezione 2**, **Numeri e saluti**, **Lezione 3** (274 cards; Lezione 3 is
  appended LAST on purpose — chapter indices in `prefs.gch` are positional, so never insert a chapter in the middle). Same line
  format. **The GENKI PDF is now local** at `kotoba/GENKI - An Integrated Course in Elementary Japanese (A4).pdf`
  (~100+ MB, **gitignored — never commit/push it**, it's copyrighted and the repo is public). PDF page = book
  page + 9 (book p.84 = PDF p.93). It's too big for Read: render pages with PyMuPDF
  (`fitz.open(pdf)[n-1].get_pixmap(dpi=110).save(png)`) into the scratchpad and Read the PNGs. When the owner
  says "arrivato a pagina X", read those pages and add exactly that vocab/grammar (no more). Lessons 1-2 were
  written from standard GENKI before the PDF was available.
- **`KANA_ROWS`** — `const` array of **26 rows** as the book divides kana: 10 gojūon + 5
  dakuten/handakuten + 11 yōon. Each row `{id, lab, h:[hiragana], k:[katakana], r:[romaji]}`.
  The 11 **yōon rows are flagged `yoon:1`** (`KANA_ROWS.forEach(... r.yoon=1)`) and are **excluded
  from the kana deck** (`buildItems` skips them) — so the Kana deck has **71 hiragana + 71 katakana**
  (gojūon+dakuten only). Yōon lives in its own **Pronunce** section (see §5). `YOON_ROWS`/`YOON_SET`
  hold the yōon rows / their hiragana combos. To add more kana, append rows here.
- **`ORARI`** (times) and **`PREZZI`** (prices) — arrays used by the "Leggere" drill. `ORARI`
  items are `{west, kanji, hira, ro}` (front shows western time like `4:00`, flip shows Japanese).
- **`CUSTOM`** = `{v, blocks[], words[{id:'cw:*', jp, kana, it, ro, block}]}` → the **"Le mie
  parole"** editor (screen `#cards`, home button `openCards`). Merged in `buildItems()`, included
  in the Export/Import JSON backup under the `custom` key.
- Dead code left in place (harmless): `RAW_PHRASES` / AI "phrase of the day" (feature removed from
  UI), `RAW_KANJI` (kanji deck defined but unused), `LESSONS`.

## 5. The Kotoba app — features (current)

- **Kanji** (in the "Kana e kanji" section, `d:'j'`, ids `j:<kanji>`): `KANJI_ROWS` = groups `{id, lab, sub, items}` with
  `[kanji, on, kun, romaji, it, strokes, [[word, kana, it]]]`. Now the 15 kanji of GENKI Lesson 3 (main book pp. 304-305,
  groups j1 = 1-10, j2 = 百千万円時). The owner asked for "workbook p. 133": **the workbook is not on disk**, so that page was
  not checked. New group = new row + a migration adding its id to `prefs.kgroups.j`. Setup toggle `#kkSeg` = `prefs.kkMode`
  all/h/k/j: it picks **what is studied** (all = enabled groups of the three together). "Disegna" also has Kanji
  (`prefs.drawScript`; `writeScript` stays h/k for Scrivi).
- **Difficili**: `HARD` map `{id:1}` (localStorage `kotoba-hard-v1`, also in backup and sync), independent of the status.
  Set by the "Difficile" button on every swipe card (key `d`), the flame in Elenco and the button in "Leggere". Group
  `'d'` in `GROUPS` = only those, within the chosen deck/blocks. Works for any new deck by itself.
- **GENKI: words / phrases** — `#kindSeg` in the GENKI setup (pref `prefs.gkind` all/w/f). Each GENKI item has `fr`
  (true = phrase), set by `gkPhrase()`: themes containing "Frasi" + the `GK_PHR` list. New phrases: put them under a
  `#… Frasi` theme.
- **"Date, ore e prezzi"** (4th home section, deck `'c'`, purple `.t-date`): 100 cards built by `pushCalItems()` in 5
  categories `CAL_CATS` (wd weekdays, mo months, md days of month, hr = `ORARI`, yen), ids `c:<cat>:<kanji>`, chosen in
  the setup (`prefs.cch`, empty = all). `n` = value (null for the question words, which the quiz skips), `irr` =
  irregular, `trap` = typical wrong reading. "Leggere orari e prezzi" lives in this hub now.
  - **`#calendar`**: *Guarda* = month grid in Japanese (`calFmt` kana/kanji, irregular in pink, tap a day = full date)
    and *Trova la data* = game month → day → weekday (`find`, `prefs.findDir` j/i).
  - **`#quiz`**: 4 options, categories `prefs.quizCats`, direction `prefs.quizDir` mix/j/i, look-alike distractors
    `QZ_TWINS`, wrong ones come back after 3. Records in `prefs.calRec {find, quiz}`; no effect on the swipe status.
- **Swipe study** (`#study`): flip cards; **swipe right = la so** (`decide('k')`), **swipe left =
  da ripassare** (`decide('l')`). Keyboard: →/← decide, Space/↑/↓ flip, `m` = mai vista, Backspace
  = undo. The X/✓ buttons were removed (swipe-only); the bottom action row is **Indietro · Gira ·
  R** so it's usable one-handed. **"R" toggle** (`btnRomaji`, pref `showRo`) shows/hides the romaji
  under word/GENKI cards for read-it-yourself practice; the R button is hidden for the kana deck
  (romaji is the answer there).
- **Setup / filters** (`#setup`): choose blocks (Parole) / lezioni (GENKI) / **kana groups**, a
  "gruppo" filter (Da imparare / Nuove / Le so già / Mai viste / Mix), direction, and session
  length. Counts and the % ring are computed live.
- **Kana = both scripts together**: in the kana deck the **editing UI stays split** (a
  `kkSeg` toggle picks the script, `prefs.kkMode`); on **Tutti**
  `selection('kana')` combines the enabled groups of hiragana + katakana + kanji in one pool, otherwise only that script.
- **Writing exercises** (coupled to the enabled hiragana groups `prefs.kgroups.h`):
  - **"Scrivi in hiragana"** (`#build`, home `openBuild`): tile-building. Bidirectional via
    `prefs.buildDir`: `r2h` romaji→kana (tap kana tiles) or `h2r` kana→romaji (tap romaji-syllable
    tiles, uses `KANA_RO` map). Words come from `BUILD_ITEMS` (includes gojūon + dakuten words).
    Yōon stays draw-only.
  - **"Disegna gli hiragana"** (`#draw`, home `openDraw`): canvas tracing; auto-includes any
    enabled kana group.
  - Both have a **Hiragana/Katakana toggle** (`buildScriptSeg`/`drawScriptSeg` → shared pref
    `prefs.writeScript`) to do the exact same exercise with katakana. Build uses `BUILD_ITEMS` for
    hiragana and a dedicated **`BUILD_ITEMS_K`** (115 katakana loanwords covering every gojūon + dakuten row) for
    katakana; `writeSet()`/`drawPool()` filter by the active script's `kgroups[script]`. `KANA_RO`
    maps both scripts' chars → romaji (so h2r works for katakana too). Default enabled katakana
    groups (migrations `kkStartV1`+`kkExtV1`): **a/ka/sa/ta/na/ha/ma/ra/wa** (+wa row = wa/wo/n);
    Words appear only if all their chars are in the groups enabled in "Studia i simboli"
    (`prefs.kgroups`), **except `WRITE_EXTRA` = ー / ッ / っ, which are always allowed** in
    romaji→kana (not a selectable group). In kana→romaji, words with those chars are skipped (no
    syllable of their own). A small ッ/っ in the answer adds ツ/つ as a trap tile (`SMALL_TRAP`).
- **"Miscuglio"** (Kana hub, act `mix` → `startBuild(true)`): the same `#build` screen in a mixed
  mode (`build.mix`). Words come from **both** `BUILD_ITEMS` (hiragana) and `BUILD_ITEMS_K`
  (katakana), filtered by each script's enabled groups (`buildPoolFor(s)`, items tagged `sc`), and
  interleaved by `mixPool()` (the shorter list is recycled so katakana don't run out). Each word
  shows a coloured **hiragana/katakana badge** (`.hb-script`); the Hiragana/Katakana toggle is
  hidden. In r2h the tile bank always mixes both scripts: the **twins** of the answer chars from
  the other script (`KANA_TWIN`, か↔カ) + random symbols of both. h2r works too (romaji tiles).
- **Record (Scrivi / Miscuglio)**: `#buildRec` under the toggles shows **Serie** (words right in a
  row, `build.streak`) and **🏆 Record** = best streak ever, saved in `prefs.buildRec`
  `{h, k, mix}` — separate for Scrivi-hiragana, Scrivi-katakana and Miscuglio (both directions
  share it). A wrong full answer or skipping with Avanti resets the streak; beating the record
  shows a "Nuovo record!" toast once per session (`buildStreakHit()`, `renderBuildRec()`).
- **"Leggere"** (`#reading`, home `openReading`): flip-card reading drill with an **Orari / Prezzi**
  segment and a format toggle (`readFmt`: Rōmaji / かな / 漢字 / Tutti). Emphasizes irregular
  readings (よじ/しちじ/くじ, さんびゃく/ろっぴゃく/はっぴゃく, せん/さんぜん/はっせん).
- **"Storie e fumetti"** (Parole hub): two screens — **`#stories`** = the **list** (grouped
  Fumetti / Storie lunghe / Storie brevi, filter Tutte · Da leggere · Lette, ✓ on read ones,
  `renderStoriesList()`), **`#story`** = the **reader** (`openStory(i)`, `renderStory()`,
  prev/next = pages of a comic, then the next/previous item). Read state: `prefs.storyRead`
  (`{id:1}`), toggled by the "Segna come letta" button; filter in `prefs.storyFilter`.
  `storyCatalog()` merges three sources, each item with a **stable `id`**:
  - **`COMICS`** (`C1…`): multi-page comics `{id,t,it,ten,pages:[[panel…]…]}`, panel
    `{bg, cap:[jp,it,en]?, l:[[who,jp,it,en]…]}`; `bg` ∈ street/shop/home/park/school/cafe/night;
    characters in `CAST` (ken, yui, mario, ten, sensei, mike = cat, pochi = dog) drawn as inline
    SVG by `avatarSVG()`. "Mostra traduzione" shows it/en + auto-romaji under each bubble.
  - **`LONG_STORIES`** (`L1…`): longer hiragana+katakana stories `{id,t,it,ten,jp,tr,en}`,
    one line of `jp` = one paragraph; romaji is **generated** (`autoRomaji()`).
  - **`STORIES`** (ids `h1…h28`): the original 28 short hiragana-only stories `{t,it,jp,tr,ro}`.
  New content must use the owner's vocab (all Parole blocks + GENKI + katakana loanwords) and put
  **spaces between words** (bunsetsu): that's what makes each word tappable.
- **Tap-a-word (stories, comics, mixed)**: text → `tappableJP()` (`splitSent()` first splits
  glued sentences after 。！？、 and between 」「; each token → `<span class="tw">`). Tapping shows
  `#wtip` above the word; a **Romaji / Traduzione / Entrambi** seg (`.tapmode`, pref
  `prefs.tapMode`, migrated from the old `tapTrans`) picks what it shows. The gloss comes from
  **`glossOf(word)`**: `STORY_GLOSS` (manual `[romaji, it, en]` for names, conjugations and words
  outside the vocab) → exact vocab item → polite verb forms (ます/ました/ません/ませんでした/
  ましょう/たい… via `masuStem()` on the vocab verbs) → い-adj past/negative → copula (です/
  でした/じゃないです…) → 〜さん, 〜な → trailing particles (`PARTS`, glossed with `P_IT`/`P_EN`).
  `meanText()` builds the text (IT/EN). **When adding stories, check that every token has a gloss**
  (in the browser: every `tappableJP` token where `glossOf(token.replace(TAP_PUNCT,''))` is
  null) and add the missing ones to `STORY_GLOSS`.
- **"Frasi miste (hira + kata)"** (`#mixed`, Parole hub): a reader like Stories over
  **`const MIXED`** (15 short `{jp, ro, it}` phrases mixing hiragana + **katakana loanwords**
  readable with the owner's known katakana rows). Same tap-a-word + reveal.
- **"Pronunce (yōon)"** (`#yoon`, reached from the Kana hub): the yōon sounds (きゃ・しゃ・ちょ…)
  pulled out of the kana symbol deck into their own section. It has (a) **"Studia le parole (swipe)"**
  → `startYoon()` runs a normal study swipe over the **59 real words whose kana reading contains a
  yōon** (`yoonPool()` filters ITEMS by `YOON_SET`), with a special card layout (global flag
  `yoonSession`: front = the word, back = romaji + meaning, R toggle hidden); and (b) a **review
  chart** (`renderYoonChart()` from `YOON_ROWS`: hiragana + katakana + romaji for all 33 combos).
- **"Dizionario"** (`#dict`, Parole hub): searches all ITEMS by it/jp/kana/romaji substring,
  with an on-screen **hiragana keyboard** (`buildDictKbd()`).
- **"Ripasso GENKI"** (`#ripasso`, GENKI hub): three tabs `#ripSeg` (pref `prefs.ripTab` g/f/t) —
  **Grammatica** = the grammar "bignami" below; **Frasi** = ready-made mini-dialogues A/B by topic
  (`RIP_PHRASES`: presentarsi, numero di telefono, ore, prezzi, negozio/ristorante, di chi è, じゃないです,
  dov'è, も); **Tabelle** = hours 1-12 (+ はん), prices ×100/×1000, tens, phone digits, こ・そ・あ・ど
  (`RIP_HOURS/HUND/THOU/TENS/DIGITS/DEMO`, irregular readings in pink). Grammar (`GENKI_REVIEW`),
  Lezione 1 + Lezione 2 **through p.65/66** (all L2 grammar: demonstratives, …の/だれの, も,
  じゃないです, ～ね/～よ, … を ください, plus big numbers/prices ひゃく/せん/まん, を おねがいします,
  どうぞ/どうも, いらっしゃいませ/ぜんぶで) + **Lezione 3 pp. 84-88, checked on the PDF** (vocab pp. 84-85;
  grammar pp. 86-88: three verb groups, ます/ません conjugation incl. かえる, how to classify る-verbs,
  present = habit/future, を, full verb tables `RIP_VERBS`) + **Lezione 3 · Kanji pp. 304-305** (on/kun, sound changes,
  counting with つ, 万, `ripKanjiTable()`); (the rest of the particles で/に/へ, time, 〜ませんか come on later pages).
  GENKI deck = 274 cards (Lezione 3: 63 vocab + phrases) (L2 also has Cibo, Altre cose,
  Espressioni al negozio, Numeri grandi 100-10.000, Frasi al negozio). Still standard-GENKI content
  (no PDF on disk).
- **Elenco** (`#list`) and **Le mie parole** (`#cards`); Export/Import JSON backup.
- Home section buttons are tinted by section color: **Parole `#2B9FDA`**, **Kana `#FF6F9F`**,
  **GENKI `#4FA07A`**, **Date `#7461CF`** (`.t-parole` / `.t-kana` / `.t-genki` / `.t-date`).

## 6. Deploying changes

1. Edit `kotoba/index.html` (or portfolio files).
2. `git add` + `git commit` in Italian (with the Co-Authored-By line).
3. **Wait for the owner's "Pusha"**, then `git push origin main`.
4. GitHub Pages redeploys in ~1 minute at https://pierpaolos.github.io/kotoba/.
   **Content changes need no rebuild of anything** — the installed Android app loads the live site.

To verify locally before pushing: serve the repo with any static server
(`python -m http.server 8731`) and open `http://localhost:8731/kotoba/`. (In the Claude desktop
browser pane, a `file://` page only renders as a static snapshot — use the http server for
interactive checks / `javascript_tool`.)

## 7. The "known vocabulary" PDF worksheets

The owner likes custom **printable hiragana reading-practice PDFs** (sentences + short stories +
mini-comics) built *only* from words he already knows. Recipe that works without extra installs:

- **Scope "words he knows"** = `RAW_WORDS` blocks 1–6 (+ block 7 "Orari" when he says "orari") +
  all `RAW_GENKI` + the `ORARI` times. Use the **hiragana** field; for hiragana-only output, avoid
  katakana loanwords (ラーメン, コーヒー, パン, ノート…). Keep grammar to what he has
  (は/の/か/が/を/も/と, です, これ/それ/あれ・この/その/あの・ここ/そこ/あそこ, numbers, times,
  い-adjectives). Always include a **Soluzioni** section with rōmaji + Italian.
- **Build** a styled self-contained HTML (CSS `@page A4`, `print-color-adjust:exact`, JP font
  stack `"Yu Gothic","Meiryo","MS Gothic"`), draw mini-comics in **HTML/CSS** (panel + bubble divs
  + small inline-SVG faces). **Convert with headless Edge/Chrome:**
  `msedge.exe --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="out.pdf" "file:///…/in.html"`.
  Verify by **Read**-ing the generated PDF (renders pages as images). Deliver with SendUserFile.
- The first one generated was a 7-page `Kotoba-esercizi-lettura.pdf`.

## 8. Android APK (TWA) — NOT in this repo; must be transferred separately

Kotoba is also published as an **Android APK**: a **TWA (Trusted Web Activity)** that wraps the
live site and opens **`/kotoba/`**. Because it's a TWA, **content updates need NO APK rebuild** —
pushing `kotoba/index.html` updates the installed app automatically. Rebuild the APK only to change
icon / name / package / version.

Lives **outside this repo** on the original Windows machine and **will not transfer by cloning the
repo** — copy these folders to the new machine if APK work is needed:
- **`D:\Kotoba-APK`** — the Bubblewrap TWA project (`twa-manifest.json`, `app/build.gradle`, …,
  the signed `Kotoba-1.0.2.apk`; `_backup-1.0.1/` = sources before the widgets).
- **`D:\Kotoba-APK\android.keystore`** + **`D:\Kotoba-APK\KEYSTORE-SECRET.txt`** — the signing key
  and its password. **CRITICAL: never lose these** — they're required for every future update and
  for the Play Store. (The password is intentionally *not* reproduced here.)
- **`D:\Android\Sdk`** — a clean Android SDK copy (API 36, build-tools 36.0.0). It was placed on
  `D:\` on purpose: the Claude desktop sandbox **virtualizes `%LOCALAPPDATA%`**, so an SDK under
  `…\AppData\Local\Android\Sdk` is invisible to Node/Gradle. Keep anything Gradle must see off
  `%LOCALAPPDATA%`.

In the repo itself, only **`.well-known/assetlinks.json`** is APK-related — the Digital Asset Links
file (contains the signing cert SHA-256, which is public) that lets the TWA run full-screen with no
URL bar. It's domain-level, so `/kotoba/` verifies fine.

Config facts: packageId `io.github.pierpaolos.kotoba`, minSdk 24, `launchUrl`/`startUrl` `/kotoba/`,
current release **v1.0.2 (versionCode 3)**. Rebuild recipe (PowerShell): set
`JAVA_HOME`/`ANDROID_HOME`, run `gradlew.bat assembleRelease --no-daemon`, then zipalign + apksigner
with build-tools 36.0.0 (don't use `bubblewrap build` — launch Gradle directly), bump
versionCode/versionName for a release. (If you re-clone the APK project, re-read its
`twa-manifest.json` for the exact current values.) `KEYSTORE-SECRET.txt` holds just the password on
one line (read it with `(Get-Content KEYSTORE-SECRET.txt -Raw).Trim()`, never print it).

**Home-screen widgets (since v1.0.2)** — native Android code in the APK project (not in this repo):
`app/src/main/java/io/github/pierpaolos/kotoba/widget/` (`BaseWidget`, `PhraseWidget`, `KanaWidget`,
`WidgetData`), layouts `res/layout/widget_phrase.xml` / `widget_kana.xml`, info `res/xml/widget_*_info.xml`,
receivers + `INTERNET` permission in `AndroidManifest.xml`.
- **Frase giapponese** (4×2): random phrase, *Traduzione* shows romaji + Italian, *Altra frase →*,
  a new phrase by itself every ~30 min; tapping the header opens the app.
- **Kana** (3×3): random hiragana/katakana (*Entrambi ▾* chip cycles Entrambi/Hiragana/Katakana), tap the
  card for the romaji, **✓ La so** / **✗ Ripasso** (✗ puts it in a widget-only review queue that comes
  back ~1 time in 3). Real swipe is impossible in Android widgets; widget state is NOT linked to the
  app's progress (that lives in the TWA's browser storage).
- **Data**: `kotoba/widget.json` on the site (generated by `node tools/gen-widget-json.js kotoba/index.html
  kotoba/widget.json` from the phrase list in the script + `MIXED` + `KANA_ROWS`). The widgets download it
  at most every 12 h (`WidgetData`), so **new phrases need only a site push**; a fallback copy is bundled as
  `res/raw/widget_data.json` (refresh it when rebuilding the APK).

## 9. Gotchas & history

- `window.history` vs the global `history` var (see §3).
- The domain root is the **CV/portfolio**, not a photo app — an earlier mistake restored a "Retro
  Cam" app from a backup branch; the correct portfolio was found at commit `3af1b33` and restored.
- GENKI card ids must be unique; a duplicate (`あの` in both "Uso comune" and "Lezione 2") was fixed
  by writing the Lezione-2 demonstratives as `この〜/その〜/あの〜/どの〜`.
- The GENKI PDF and the `Kotoba-APK/` copy (keystore + password!) sit inside the repo folder but are
  **gitignored** (`.gitignore`): never `git add -A`/`-f` them. The GitHub site exists mainly so pushes update
  the Android app installed on the owner's phone.

## 10. What does NOT come with a `git clone` (checklist for the new account)

- This `CLAUDE.md` (it's committed, so it **does** come along — it carries the knowledge the old
  account's `~/.claude` memory held).
- **Not** included: the APK project `D:\Kotoba-APK`, the keystore + its password file, the SDK copy
  `D:\Android\Sdk` (see §8) — copy manually if you'll touch the Android app.
- **Not** included: the original chats' transcripts (they live under the old account's
  `~/.claude/projects/…`). This file is the distilled substitute; optionally copy those transcripts
  too if you want the raw history.
- Re-create local verification tooling as needed (static server; headless Edge/Chrome for PDFs).

## 11. Internationalization (Italian / English) — IMPORTANT for any UI change

The app has a full **IT/EN language toggle** (`langBtn` next to the theme button; pref `prefs.lang`).
Architecture — one mechanism, keyed by the **exact Italian string**:
- **`TR`** = one big map built via several `Object.assign(TR, {…})` calls (Italian → English): UI
  strings, all ~588 word/GENKI **meanings**, block/chapter/theme/group names, prices, all 28 story
  titles+translations, and the grammar (ripasso) notes/means/examples.
- **`L(s)`** = `prefs.lang==='en' && TR[s]!=null ? TR[s] : s` (falls back to the Italian). Used
  everywhere a user-visible Italian string is emitted dynamically, e.g. card meanings `L(x.it)`,
  `L(G.name)`, `toast()` auto-applies `L`.
- **Static HTML** is NOT marked up per-element. `captureI18nBaseline()` (called at init, before the
  first render) snapshots every static text node + aria-label/placeholder; `applyLang()` re-walks
  and replaces each from the baseline via `TR` (Japanese/romaji/numbers aren't keys, so they're left
  alone). Dynamic containers are re-rendered with `L()` and are skipped by the walk.
- The lang toggle calls `applyLang()` + `renderHome()` + `renderFor(current)`.

**When you add ANY new user-visible Italian text:** add its exact string as a key to `TR` with the
English value. If it's rendered dynamically (JS/innerHTML), also wrap it in `L(...)`. Static HTML
needs no wrapping — just the TR entry. To verify coverage: load, and with `prefs.lang` left at its
default walk `document.body` text nodes (excluding `<script>`/`<style>` and dynamic-id containers)
for any whose trimmed text has no `TR[...]` entry — that lists exactly what's missing.

## 12. Watchface Amazfit Bip 6 (`kotoba-watchface/`)

A **Zepp OS** watchface (API v1 globals `hmUI`/`hmSensor`, config v3, target `bip6`, 390x450,
deviceSource 9765120/9765121/10158337, appId 1565950). `watchface/index.js` = layout: native `IMG_TIME`
digits in **Fredoka** like the app titles (also in AOD), Italian date, heart (icon) + battery pulled in
from the curved corners, and a study card with a random **hiragana/katakana only** (no phrases) on every
screen wake (`WIDGET_DELEGATE` `resume_call`; kept if the screen was off <30 s and not revealed). Card:
centre tap = romaji (again = next), left zone/‹ or swipe right = previous, right zone/› or swipe left =
next; history of 30 (`hist`/`idx`). Swipe uses CLICK_DOWN/UP `info.x` and may be eaten by the system —
the side zones always work. `watchface/data.js` (kana only) is generated from `kotoba/widget.json` by
`node tools/gen-data.js`; digit/heart/chevron images + preview by `python tools/gen-assets.py`
(`tools/fonts/Fredoka.ttf`, OFL). Japanese text uses the
watch's system font (no custom TTF).
- Tooling: `npm i -g @zeppos/zeus-cli`; on this PC call **`zeus.cmd`** (PowerShell blocks `zeus.ps1`).
  The owner is already logged in (`zeus.cmd status`).
- Build: `zeus.cmd build -t "Amazfit Bip 6"` (→ `dist/*.zab`, ignored by git).
- Install: `zeus.cmd preview -t "Amazfit Bip 6"` prints a QR (valid 7 days) to scan in the Zepp app →
  Profilo → dispositivo → Modalità sviluppatore → Scansiona. Bump `app.version` for a new release.
- Current version 1.1.0 (code 2). New kana data in `widget.json` reach the watch only after `gen-data.js` + a new preview/install.

## 13. Portfolio (domain root)

Apple-style page, no build step: `index.html`, `assets/css/site.css`, `assets/js/site.js` (language, lazy videos,
scroll timeline) and `assets/js/scene.js` (three.js). Concept: **outside the headset = light, inside the lens = dark**.
- **`#stage`**: one sticky viewport driven by scroll (`TRIP`/`OPEN`/`HOLD` in screens, `BEATS` = text windows). The
  Quest 3 camera path is the `KEYS` table in `scene.js`. The lenses are **transparent holes in the canvas**: the first
  project's `<video>` sits under it, so entering the lens is seamless. Other projects open with a circular `clip-path`.
  Those worlds carry a `.rim` (lens edge: blur, vignette, colour fringe, plastic ring; built in `site.js`, styled in
  `site.css`). While opening they need `opacity:.999`, or Chrome culls the world underneath and the corners go black.
- **Phones do not use WebGL** (on the owner's phone the model never showed): `assets/js/seq.js` plays 200 pre-rendered frames with transparent
  lenses (denser where the headset moves more, cropped, streamed coarse to fine) and blends neighbours, so every scroll step changes the image;
  same interface as `scene.js`; also the fallback when WebGL fails. Pack: `assets/model/quest-<theme>.bin` (~3.2 MB per theme).
  No `backdrop-filter` on the lens rim on phones, and styles are written only when they change: both caused stutter.
  **After any change to `KEYS`, the model or the scene lighting, rebuild them** (light and dark) with `tools/make-seq.cjs`.
  Beats order: intro, mixed, virtual, augmented reality, "here is some of my work", then the dive into the lens.
- **Theme**: `html[data-theme]` light/dark, follows the device until the nav button is used (`portfolio-theme`; same logic
  for the language). The inside of the lens and the shelf stay dark in both. `scene.setTheme()` swaps the 3D backdrop.
- **`#ai`**: section about working with Claude (logo path from simple-icons), with a mock chat about this very site.
- **Fallback**: without WebGL, or with "reduce motion", the class `live` is not set and the page is a plain column
  (poster `assets/img/quest3.webp`). Keep both versions working.
- **AR phone frames** (`.phone video`, `data-one` = one file for all screens): 540x1104 clips and posters made by `tools/encode-ar.py OUT_DIR`
  from `C:\Users\Pierre\Desktop\Videos\AR`.
- **Languages**: English in the HTML, Italian in `data-it` on the same element (text only, no inner markup).
  Pref in localStorage `portfolio-lang`, default = first of it/en in the browser languages, else English.
- **Videos**: `assets/video/<clip>.mp4` + `<clip>-s.mp4` (phones, <800px: **portrait 3:4 crop at full height**, so it stays sharp),
  silent H.264, 6-11 s, ~1-7 MB, poster `assets/img/<clip>.webp`; loaded only when near. Made by `tools/encode-clips.py OUT_DIR`
  (cuts, crops, quality per clip) from the originals in `C:\Users\Pierre\Desktop\Videos` (480 MB, not in git, with the original GLB).
- **Reduced motion**: animations run by default even when the device asks for less motion (owner's choice: battery savers turn it on); those
  visitors get a "Stop animations" button (`.motion`, pref `portfolio-motion`=`off`, class `still` = static page). If neither
  the 3D nor the frames load, `live()` runs anyway and moves `.poster`. `/#info` shows a diagnostic box for remote phone debugging.
  Blocked autoplay is retried on first touch; a lost WebGL context is rebuilt. Bump `?v=` of css/js in `index.html` when they change.
- Phone tests: use real touch events (`Input.dispatchTouchEvent`); `synthesizeScrollGesture` with type `touch` does not scroll headless.
- `assets/model/quest3.glb` = original via `gltf-transform optimize --compress meshopt --simplify-ratio 0.35
  --texture-compress webp --texture-size 1024` (8.6 MB → 346 KB). `assets/js/three.bundle.js` = three 0.170 + GLTFLoader +
  MeshoptDecoder, tree-shaken with esbuild: a new three class must be added to the bundle's exports first.
- **Icon/logo** (`assets/logo/`): initials are **"SP"** (not "PS": it read as Photoshop). *In the page* = 3D logo, solid S seen
  through a thick glass P: `sp-mark-light|dark.webp` (nav, swapped by `data-tone`), `sp-glass-light|dark.webp` (large; dark one
  above the contacts). *Icon* = flat black letters on a white satin tile (`icon-*.png`, `apple-touch-icon.png`, `favicon.ico`);
  `sp.svg` = flat one-colour version. The glass one is a Cycles render: `python`-in-Blender script `tools/logo-sp.py` (usage inside).
- **Skills part** (`#skills`, after the phone apps): Blender (mocap clip as background only, never described; phones use a stacked version of
  it, robot on top), 3D printing (`.printer`: the figurine grows on the bed), `.spin` (36-frame sprite `critical-fail-360.webp`, drag or scroll),
  Premiere (`.desk`: one screenshot split in CSS 3D layers). `[data-p]` elements get `--p` 0..1 from the scroll. Sources in
  `C:\Users\Pierre\Desktop\Videos\NewStuff`; figurine renders: `tools/figurine-extract.py` then `tools/figurine-render.py`.
- Check phones at 320, 360, 390, 412 px **and in landscape** (844x390): special rules are at the end of `site.css`.
- The Browser pane throttles `requestAnimationFrame`: measure fps in a real Chrome, not there.

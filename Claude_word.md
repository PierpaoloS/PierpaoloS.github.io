# Claude_word.md — Diario di bordo completo del progetto

> **A OGNI CLAUDE CHE APRE QUESTO PROGETTO (su qualsiasi dispositivo): LEGGI QUESTO.**
>
> Questo file è il **registro completo di tutto ciò che è stato fatto** in questo progetto —
> incluso il lavoro svolto nei suoi **fork e sottofork** (i branch git `main`,
> `Revive-Website`, `backup-sito-vecchio`). Serve perché, aprendo il progetto da un altro
> dispositivo o account, tu sappia *esattamente* a che punto siamo arrivati senza dover
> ricostruire la storia dai commit.
>
> ### 🔴 REGOLA DI MANUTENZIONE (obbligatoria)
> **Questo file è committato e va tenuto aggiornato.** Ogni volta che fai una modifica al
> progetto (codice, contenuti, APK, PDF, struttura…), **prima di chiudere il lavoro aggiorna
> questo file**: aggiungi una voce in fondo alla *§5 Timeline* con la data, cosa hai fatto e
> l'hash del commit (se già committato), e aggiorna la *§6 Stato attuale* se è cambiato.
> Poi committa `Claude_word.md` insieme alle altre modifiche. Questa regola vale per ogni
> Claude futuro: **tramandala, non rimuoverla.**
>
> **Rapporto con `CLAUDE.md`:** `CLAUDE.md` (che si carica da solo a inizio sessione) resta la
> guida su *com'è fatta* l'app e *come si lavora* (architettura, convenzioni, deploy, APK).
> *Questo* file è invece la *storia di cosa è stato fatto nel tempo*. Tienili entrambi
> aggiornati; non duplicare l'architettura qui, rimanda a `CLAUDE.md`.

---

## 1. Cos'è questo progetto (in breve)

Repository **`PierpaoloS.github.io`** — sito GitHub Pages personale dell'owner
(**Pierpaolo**, utente GitHub **PierpaoloS**), servito su **https://pierpaolos.github.io**.
Sito **statico**, nessun build/framework/CI: si modificano i file e si pusha.

Due cose indipendenti sullo stesso dominio:

| URL | Cosa |
|-----|------|
| `/` (root) | **"Serrano Pierpaolo Portfolio"** — sito personale/CV (sito statico Bootstrap classico). |
| `/kotoba/` | **Kotoba Swipe** — PWA vanilla-JS per studiare giapponese. **Qui avviene ~tutto lo sviluppo attivo.** |

L'owner è **italiano**, sta **imparando il giapponese** (livello GENKI lezione 1–2), usa Kotoba
per studiare. **Comunicazione, UI e messaggi di commit: tutti in italiano.** Push: si committa
in locale e si aspetta il **"Pusha"** esplicito prima di `git push origin main`.

> Dettagli completi di architettura, content model, feature, deploy, APK e i18n: vedi
> **`CLAUDE.md`** (nella stessa cartella).

---

## 2. Dove vive ogni cosa

- **Nel repo:** `index.html` + `css/ js/ img/ fonts/ html/ vendor/` (portfolio) e la cartella
  **`kotoba/`** (`index.html` monofile ~3450 righe + `manifest.webmanifest` + icone).
  `.nojekyll` e `.well-known/assetlinks.json` stanno nella root del dominio (servono alla TWA).
- **Fuori dal repo** (NON arrivano con un `git clone`, vanno copiati a mano — vedi `CLAUDE.md` §8):
  - `D:\Kotoba-APK` — progetto TWA Bubblewrap dell'**APK Android** + keystore + password.
  - `D:\Android\Sdk` — copia pulita dell'Android SDK (fuori da `%LOCALAPPDATA%` di proposito).
  - I PDF di esercizi generati su richiesta (consegnati via chat, vedi §7).
  - I transcript delle chat originali (vivevano sotto `~/.claude/projects/…` del vecchio account).

---

## 3. I fork e sottofork (branch git) — cosa c'è in ognuno

Il repo ha **3 branch**. Tutti sono raggiungibili da `main` (le loro punte sono antenati di
`main`): niente lavoro è rimasto "orfano" fuori da `main`.

| Branch | Cos'è | Punta |
|--------|-------|-------|
| **`main`** | Branch di lavoro e default. Contiene tutta la storia attuale: portfolio alla root + Kotoba in `/kotoba/`. | `578d82d` |
| **`Revive-Website`** | Il fork dove è stata **caricata la prima versione dell'app giapponese (Kotoba)** prima di sostituire il sito. Interamente confluito in `main` col merge `e5ffb7c`. | `0f16420` |
| **`backup-sito-vecchio`** | Backup di un **vecchio sito diverso: "Retro Cam"**, un'app fotocamera/photo-booth con filtro AR (faccia di cane). ⚠️ **Non è il sito giusto**: un errore passato lo restaurò per sbaglio; il portfolio corretto era al commit `3af1b33`. Tenere solo come backup storico. | `daf6816` |

---

## 4. Le "ere" del progetto (sintesi)

Il repo ha cambiato natura più volte. In ordine:

1. **2023 — Sito CV/portfolio "Serrano Pierpaolo"** (Bootstrap statico). È la versione oggi
   restaurata alla root del dominio.
2. **2026-03 → 07 — Esperimenti vari**: test AR (modelli 3D), un sito di prova "travel japan",
   una pagina di gestione spese vacanze.
3. **2026-09 (fork `backup-sito-vecchio`) — "Retro Cam"**: app fotocamera con photo-booth 2016
   e filtro AR a faccia di cane (molte iterazioni di allineamento/rilevamento). Ramo laterale,
   poi abbandonato.
4. **2026-09-24 (fork `Revive-Website`) — nasce Kotoba Swipe**: l'app di flashcard giapponesi
   sostituisce il sito su `main`.
5. **2026-09-25 → oggi — Sviluppo continuo di Kotoba Swipe** (vedi timeline dettagliata §5).

---

## 5. Timeline dettagliata (tutto il lavoro, con hash commit)

> Ordine cronologico. Hash = commit git. Le voci marcate *(fuori repo)* non hanno commit qui.

### 2023 — Portfolio CV originale (branch poi confluito in `main`)
- `dad4bb9`..`3af1b33` (2023-08-29 → 09-07) — Creazione e messa online del sito CV/portfolio
  "Serrano Pierpaolo" (Bootstrap): esperienze, foto innovazione, logo, header, vari fix.
  **`3af1b33` è la versione "buona" del portfolio** poi restaurata alla root nel 2026-11.

### 2026 — Esperimenti
- `38c6bf6` `83731c3` `0e46554` `586bf87` (2026-03) — Test realtà aumentata (AR), cambio modello 3D.
- `018e7da` (2026-07-15) — Sito di prova "travel japan".
- `749dc92` `7c728ab` (2026-07-31) — Pagina spese + gestione spese vacanze; major fix.

### 2026-09 — Fork `backup-sito-vecchio`: "Retro Cam" (app fotocamera, poi abbandonata)
- `5950716` `206c487` `f3f47ee` `9f2f7b0` `4b7bcc0` (2026-09-04) — Photo booth 2016, foto, edit.
- `99144a8`..`daf6816` (2026-09-04, v3→v12) — Filtro AR "cane": cache-busting, rimozione
  crossOrigin, rilevamento keypoints/telefono (delegate CPU, camera Full HD), vari fix di
  allineamento (orientamento occhi→bocca, tetto larghezza, debug puntini viso). Ultimo: fix
  `coverBox` con argomenti sbagliati.

### 2026-09-24 — Nasce Kotoba Swipe (da fork `Revive-Website`)
- `0f16420` (su `Revive-Website`) — **"Uploading Japanese Word App"**: prima versione dell'app.
- `e5ffb7c` — Merge su `main`: **il sito viene sostituito da Kotoba Swipe**.
- `713cde6` — Card parole: romaji sul lato giapponese, solo italiano sul lato traduzione.

### 2026-09 → 10 — Prime feature di Kotoba
- `2c4e8cd` (2026-09-25) — **"Le mie parole"**: editor di gruppi/parole personalizzati (schermo
  `#cards`), salvate in localStorage `kotoba-custom-v1`, incluse nel backup Esporta/Importa.
- `b4545c6` `71ef642` (2026-09-27) — **Canzoni/karaoke** (player YouTube con evidenziazione righe)
  + **sync tra dispositivi** (Firebase RTDB via REST). *(Le canzoni verranno poi rimosse.)*
- `f2e0d6e` `ca881c4` `4138ea5` `3302ba6` (2026-10-05) — Sezione **Ripasso** + **Frase del
  giorno** (IA Gemini) + nuove parole nelle card + bug fix (chiavi, ecc.).
- `152e7e3` (2026-10-06) — Frase del giorno: **banca statica** di frasi (istantanea) oltre all'IA.
- `4666750` (2026-10-21) — Aggiunta pagina **"conti"** (gestione spese). *(Poi eliminata.)*
- `93e8406` (2026-10-25) — Edit su hiragana e parole; stato **"Mai vista"** ridefinito.
- `2eb23f4` (2026-10-29) — **Semplificazione**: rimosse Canzoni e Ripasso-lezioni; mazzo simboli
  limitato ai soli hiragana.

### 2026-11 — Rework GENKI, kana, esercizi di scrittura, spostamento in `/kotoba/`
- `5e15b17` (2026-11-02) — **Mazzo "GENKI"** (terzo mazzo, verde): card dal libro GENKI (`RAW_GENKI`).
- `c828134` (2026-11-05) — Nuovi capitoli GENKI ("Uso comune") + sezione lezioni.
- `d6ee283` (2026-11-06) — **Ripasso GENKI** reintrodotto (leggero, `GENKI_REVIEW`, Lezione 1).
- `d007eb9` (2026-11-08) — Filtro GENKI per-lezione (`@Chapter`) + esercizio **"Scrivi in hiragana"**
  (costruzione a tessere, `#build`).
- `5232adf` (2026-11-09) — **"Switch to App apk"**: predisposizione per l'app Android (TWA).
- `6da75dc` (2026-11-09) — Updates.
- `0493a5f` (2026-11-09) — **Ripristino sito vecchio + hiragana/katakana pieni**: l'app Kotoba
  viene spostata nel sottofolder **`/kotoba/`**, la **root torna al portfolio CV** (restaurato
  da `3af1b33`); nuovo sistema **kana a gruppi** (26 righe `KANA_ROWS`, 104 hiragana + 104 katakana).
- `b3a05f1` (2026-11-13) — Updates app: gojūon completo negli esercizi, **rimossa "Frase del
  giorno"** dalla UI, pulsanti home colorati per sezione, Orari con toggle formato.
- `dd9b6ff` (2026-11-14) — Toggle **"R"** per mostrare/nascondere il romaji nelle card di studio.
- `d36a044` (2026-11-14) — Esercizio "Scrivi" **bidirezionale** (hiragana→romaji + toggle direzione).
- `86747cd` (2026-11-14) — Hiragana completi (gojūon+dakuten), Ripasso Lezione 2, capitolo GENKI
  "Numeri e saluti", Orari (toggle romaji/kana/kanji), pulsanti home colorati.
- `032913f` (2026-11-15) — **Studio con una sola mano**: rimossi i pulsanti X/✓ (solo swipe);
  barra in basso = Indietro · Gira · R.
- `c90cdcc` (2026-11-16) — Nel mazzo kana, **hiragana e katakana selezionati si studiano e
  contano insieme** (editing resta diviso per script).

### 2026-11 (fuori repo) — APK e PDF
- *(fuori repo)* **2026-11-09 — APK Android (TWA)** costruita con Bubblewrap in `D:\Kotoba-APK`.
  Wrappa il sito live e apre `/kotoba/`. **Rilascio v1.0.1 (versionCode 2).** Gli aggiornamenti
  di contenuto **non richiedono rebuild** (la TWA carica il sito live). Keystore + password in
  `D:\Kotoba-APK` (CRITICI, mai perdere). Dettagli build: `CLAUDE.md` §8.
- *(fuori repo)* **2026-11-21 — PDF esercizi di lettura**: generato `Kotoba-esercizi-lettura.pdf`
  (7 pagine) — frasi + storielle + mini-fumetti in soli hiragana, dalle parole che l'owner già
  conosce (HTML stilizzato → Edge headless print-to-pdf). Ricetta: `CLAUDE.md` §7.

### 2026-11 → 12 — Documentazione, storie, katakana, GENKI L2, bilingue
- `f979f71` (2026-11-24) — **Aggiunto `CLAUDE.md`**: handoff completo per onboarding su nuovo account.
- `da8995d` (2026-11-25) — Nuova sezione **"Storie in hiragana"**: 20 storielle brevi solo
  hiragana (con traduzione e romaji), schermo `#stories`.
- `98ab2e5` (2026-11-28) — Esercizi **Scrivi e Disegna con switch Hiragana/Katakana** (gruppi
  katakana a-ta abilitati, parole katakana dedicate `BUILD_ITEMS_K`).
- `b63c2d0` (2026-11-28) — **GENKI Lezione 2 fino a p.63**: aggiunte particelle finali ね/よ e
  … を ください (ripasso + card).
- `578d82d` (2026-11-28) — **Pulsante lingua Italiano/English** con traduzione completa
  (interfaccia + ~588 significati + storie + grammatica). Meccanismo i18n: `CLAUDE.md` §11.

### 2026-12
- *(commit di creazione)* (2026-12-02) — **Creato questo file `Claude_word.md`** (diario di bordo
  completo + regola di auto-aggiornamento) e aggiunto in `CLAUDE.md` un rimando ad esso.
- `c1c7a3e` (2026-12-02) — **Home a sezioni + sezione Pronunce (yōon) + ombre.**
  (1) **Yōon fuori dal mazzo kana**: le 11 righe yōon di `KANA_ROWS` ora hanno flag `yoon:1` e
  NON generano simboli nel mazzo Kana (ora 71+71). Spostate in una **nuova sezione "Pronunce
  (yōon)"** (`#yoon`): swipe su 59 parole vere che contengono yōon (fronte = parola, retro =
  romaji + significato; flag `yoonSession`) + **ripasso chart** dei 33 combo (hiragana/katakana/
  romaji). (2) **Home ristrutturata**: mostra solo i **3 blocchi** (Parole/Kana/GENKI); toccandone
  uno si apre un **hub** (`#hub`, config `SECTIONS`) con tutte le sottosezioni. Pulsanti indietro
  ora `window.history.back()` (tornano all'hub). (3) **Ombre più profonde** (variabili `--shadow`/
  `--shadow-lg` a due livelli) per dare profondità a blocchi e sottoblocchi. i18n IT/EN aggiornato
  per tutte le nuove stringhe. Migrazione prefs `yoonOutV1` pulisce eventuali gruppi yōon salvati.
- `7e286b3` (2026-12-02, rifinitura) — **Ombre più morbide/diffuse** (su esempio dell'owner:
  offset verso il basso, blur ampio, alpha più leggera) e **rimossi tutti i riferimenti a Duolingo**
  nella UI: il bottone «Mai vista su Duolingo» è ora solo **«Mai vista»**, note e sub dei gruppi
  riscritti senza citare Duolingo (i18n aggiornato di conseguenza). NB: il vocabolario resta
  storicamente derivato da Duolingo, ma non è più citato nell'app.
- `ed55106` (2026-12-03) — **Tap parole + vocabolario esteso + katakana esteso + sezione
  mista + GENKI p.63/64.** (1) Nelle **Storie** (e nuova sezione Miste): **tocca una parola** →
  tooltip con il **romaji** (particella finale を/は/へ gestita; はは in eccezione) e, con il toggle
  `+ traduzione` (`prefs.tapTrans`), anche il **significato** (mappa `WORD_MEAN` kana/jp→it).
  Sistema condiviso: `tappableJP()`, `#wtip`, `hideWtip()`. (2) **+8 storie** (totale 28) con
  vocabolario fino al **blocco 11** (verbi, aggettivi, meteo, casa/colori). (3) **Katakana scrittura**:
  abilitati i gruppi **Na/Ha/Ma/Ra/Wa** (+ wa/wo/n) via migrazione `kkExtV1`; +16 parole katakana in
  `BUILD_ITEMS_K`. (4) Nuova **sezione "Frasi miste (hira + kata)"** (`#mixed`, hub Parole): 15 frasi
  con hiragana + prestiti katakana leggibili, tap+reveal, reader come le storie. (5) **GENKI**: +3
  vocaboli L2 (きょうかしょ, じしょ, かさ → 173 card); il Ripasso L2 era già completo fino a p.63/64.
  i18n IT/EN aggiornato per tutto.
- `5764dc9` (2026-12-02, rifiniture 2) — Fix segnalati dall'owner: (1) negli **hub** i
  blocchi erano attaccati → aggiunto `#hubBox{display:flex;flex-direction:column;gap:14px}`;
  (2) **ombre più evidenti** (meno spread negativo, alpha più alta, sempre verso il basso) come
  nell'esempio foto; (3) nella sezione **Pronunce** aggiunte le **parole con la doppia (piccolo っ
  / sokuon)**: `yoonPool()` ora include anche le parole con っ (pool 59→72, 18 con doppia), titolo
  sezione → "Pronunce", nuova card esplicativa del っ (raddoppia la consonante: がっこう=gak-kō) +
  chart yōon invariata. i18n aggiornato.
- `17c09af` (2026-12-07, pushato) — **Allineata la documentazione**: in `CLAUDE.md` e qui il file
  `kotoba/index.html` è ora indicato come ~3450 righe (non più ~2860) e la §11 di `CLAUDE.md` parla
  delle 28 storie tradotte (non più 20). Nessuna modifica all'app.
- `4406175` (2026-12-07, pushato) — **Nuovo esercizio "Miscuglio"** nell'hub Kana: come "Scrivi i
  kana" ma con parole sia in hiragana sia in katakana (alternate a caso). Ogni parola ha
  un'etichetta colorata che dice quale alfabeto usare; le tessere sotto sono sempre mischiate tra
  i due alfabeti (con i "gemelli" か↔カ come trappola). Funziona in entrambe le direzioni
  (romaji→kana e kana→romaji). Riusa lo schermo `#build` (`build.mix`); i18n IT/EN aggiunto.
- `16a22bd` (2026-12-07, pushato) — **Parole katakana da 28 a 115** per "Scrivi" e "Miscuglio": ora
  coprono anche le righe Y e quelle con i puntini (G/Z/D/B/P), e includono parole con la lineetta
  **ー** e la piccola **ッ** (コーヒー, チケット, ベッド…). ー e ッ/っ sono sempre ammesse (non sono un
  gruppo); le parole restano filtrate dai gruppi scelti in "Studia i simboli". Se c'è ッ, tra le
  tessere compare apposta anche la ツ grande come trappola. In kana→romaji le parole con ー/ッ
  sono saltate. Traduzioni EN aggiunte.
- `e237319` (2026-12-07, pushato) — **"Storie in hiragana" → "Storie e fumetti"**, rifatta da capo
  su richiesta dell'owner: (1) **lista** da cui scegliere (gruppi Fumetti / Storie lunghe / Storie
  brevi, filtro Tutte · Da leggere · Lette, spunta ✓ sulle lette, pulsante "Segna come letta" nel
  lettore, salvato in `prefs.storyRead`); (2) **10 storie lunghe nuove con hiragana + katakana**
  (vocabolario di tutti i blocchi Parole + GENKI, personaggi ricorrenti Mario/Yui/Ken/Mike/Pochi);
  (3) **4 fumetti a più pagine** (2–3 pagine ciascuno, vignette in HTML/CSS con personaggi SVG e
  nuvolette toccabili); (4) le 28 storie brevi restano come gruppo a parte; (5) **tap-parola
  sistemato**: interruttore Romaji / Traduzione / Entrambi, glossario `glossOf()` che riconosce
  parole del vocabolario, verbi coniugati, aggettivi, です e particelle (verificato: tutte le 667
  parole di storie, fumetti e frasi miste hanno romaji e traduzione), e le frasi attaccate dopo 。
  ora si separano. Romaji delle storie nuove generato in automatico. IT/EN completi.
- `04e3c53` (2026-12-07, pushato) — **Record in Scrivi e Miscuglio**: sotto
  i selettori compaiono **Serie** (parole giuste di fila) e **🏆 Record** (la serie migliore di
  sempre), separati per Scrivi hiragana / Scrivi katakana / Miscuglio, salvati in
  `prefs.buildRec`. Una risposta sbagliata o "Avanti" senza risolvere azzerano la serie; quando
  superi il record compare "Nuovo record!".
- `945f44f` (2026-12-11, dell'owner) — nuova pagina separata **`/sticker/`** ("Sticker Wall",
  `sticker/index.html` + `Muro.jpg`), staccata da Kotoba e dal portfolio.
- `9f8816f` (2026-12-11, pushato) — **Sticker Wall sul telefono**: la barra
  dei pulsanti in basso usciva dallo schermo (~55 px per lato su 375 px). Sotto i 560 px ora occupa
  tutta la larghezza: "Crea il tuo sticker" sopra, −/+/Tutto/Vista/Reset sotto. Vista PC invariata.
- `e7fd0b7` (2026-12-11, pushato) — **Sticker Wall, modifiche richieste**: nuovo formato quadrato
  **3×3** (9 €); nella finestra "Attacca" si **ruota** (−180°…180°) e si **ridimensiona** (30–100%) lo sticker,
  con anteprima delle caselle (cursori, rotella, due dita), sempre dentro le caselle pagate (`st.s`);
  forma **"senza forma"** = solo scritta/disegno scontornati col bordo bianco (bordo 0 = nessun contorno);
  pulsanti a pillola, pannelli editor/pagamento **scuri** come la barra; tolti i pulsanti −/+ (zoom solo
  con rotella o due dita).
- `2b9ef02` (2026-12-11, pushato) — **Sticker Wall, nuovo flusso "Aggiungi sticker"**: niente più finestra
  editor separata né finestra di pagamento. Si preme **＋ Aggiungi sticker**, si tocca una casella libera, la vista
  fa zoom sulla casella e si apre il **pannello di creazione** (di lato su PC, in basso sul telefono) a schede
  Forma / Disegno / Testo / Usura / Posa. Lo sticker si disegna **direttamente sul muro** (anteprima dal vivo con
  riflesso lucido/olografico), cambiando formato il disegno resta e la posizione si adatta alla casella scelta
  (i formati che non ci stanno sono sbiaditi). **Paga** (simulato) conferma il posto e attacca lo sticker.
- *(fix, 2026-12-12)* — **Sticker Wall, rotazione**: ruotando lo sticker oltre i 90° si ingrandiva (e poteva uscire
  dalle caselle) perché `fitInCells` usava coseno/seno con segno. Ora usa i valori assoluti; inoltre la grandezza
  scelta resta la stessa mentre ruoti e lo sticker si rimpicciolisce solo se ruotato non ci starebbe.
- `882d446` (2026-12-15, pushato) + *(fuori repo)* **APK v1.0.2 con i widget per la schermata home**:
  (1) **Frase giapponese** — frase a caso (81: 66 frasi tipiche + le 15 frasi miste), pulsante *Traduzione*
  (romaji + italiano), *Altra frase →*, cambia da sola ogni ~30 min; (2) **Kana** — hiragana/katakana a caso
  (scelta Entrambi/Hiragana/Katakana), tocco = romaji, ✓ La so / ✗ Ripasso (coda di ripasso solo del widget).
  Lo swipe vero non è possibile nei widget Android. Dati in `kotoba/widget.json` (script
  `tools/gen-widget-json.js`), scaricati dal widget al massimo ogni 12 ore, copia di riserva nell'APK.
  Codice Java in `D:\Kotoba-APK\app\src\main\java\…\widget\`, firmato con la stessa chiave
  → `D:\Kotoba-APK\Kotoba-1.0.2.apk` (si installa sopra la 1.0.1). Compilato e verificato (firma, manifest,
  risorse) ma **non provato su un telefono** (nessun dispositivo/emulatore collegato).

- `105290f` (2026-12-16, pushato) — **GENKI fino a p.65/66**: mazzo GENKI da 173 a **211** card (Lezione 2:
  Cibo おいしい/さかな/にく/とんかつ/やさい/メニュー, Altre cose ほん/くつ/スマホ/トイレ, Espressioni al negozio
  いらっしゃいませ/～を おねがいします/どうぞ/どうも/～えん/ぜんぶで, Numeri grandi 100-10.000 con le letture
  irregolari, Frasi al negozio). Ripasso L2 (pp. 58-66) +4 punti: numeri grandi e prezzi, を おねがいします,
  どうぞ/どうも, いらっしゃいませ/ぜんぶで. Traduzioni EN complete. Sempre basato sul GENKI standard (PDF non su disco).

- `b9d0733` (2026-12-16, pushato) — **Ripasso GENKI a schede**: Grammatica · **Frasi** ·
  **Tabelle**. Frasi = 9 gruppi di mini-dialoghi A/B (presentarsi, numero di telefono, chiedere/dire l'ora,
  prezzi, negozio e ristorante, di chi è, じゃないです, dov'è, も; 56 frasi con romaji e italiano). Tabelle = ore
  1-12 con はん, prezzi centinaia/migliaia, decine, cifre del telefono, こ・そ・あ・ど; letture irregolari in rosa.
  Traduzioni EN complete.

- `d122950` (2026-12-18, pushato) — **Watchface per Amazfit Bip 6** (cartella `kotoba-watchface/`, Zepp OS, Zeus CLI): ora a cifre
  native (anche AOD), data in italiano, battiti, batteria e una **carta di studio** con un kana (hiragana/katakana)
  o una frase casuale a ogni accensione dello schermo; tocco = romaji/traduzione, secondo tocco = carta nuova.
  Dati da `kotoba/widget.json` (`tools/gen-data.js`), immagini da `tools/gen-assets.py`. Installata via
  `zeus.cmd preview -t "Amazfit Bip 6"` (QR da scansionare con l'app Zepp in modalità sviluppatore).

- `a19c4c0` (2026-12-19, pushato) — **Watchface 1.1**: cifre dell'ora in Fredoka (come l'app), cuore + batteria più al centro
  (non tagliati dagli angoli curvi), solo hiragana/katakana (via le frasi), avanti/indietro tra i kana con
  le frecce ‹ › ai lati della carta o con lo swipe (cronologia di 30); se lo schermo resta spento meno di 30 s
  e il kana non è svelato, resta lo stesso.

- `72e8471` (2026-12-21, pushato) — **GENKI Lezione 3 (grammatica pp. 84-88)**: nuovo capitolo «Lezione 3» in fondo al mazzo
  (61 card: svago, cibo e bevande, luoghi, tempo, verbi in -u/-ru/irregolari, avverbi, espressioni, frasi) →
  mazzo GENKI 272. Ripasso «Lezione 3 · Fare programmi · pp. 84-88»: tre gruppi di verbi, ます/ません, で/を,
  に/へ, tempo con に/ごろ, 〜ませんか. Traduzioni EN complete. PDF non su disco → basato sul GENKI standard.

- `2afe102` (2026-12-21, pushato) — **Lezione 3 verificata sul PDF** (ora in `kotoba/`, ignorato da git come `Kotoba-APK/`):
  vocabolario pp. 84-85 + コーヒー e カフェ (mazzo 274); ripasso riscritto sulle pp. 86-88 (gruppi di verbi,
  coniugazione ます/ません con かえる, come riconoscere i verbi in る, presente = abitudine/futuro, を); tolti
  で, に/へ, tempo e 〜ませんか, che vengono nelle pagine dopo.

### 2026-12-22 — Portfolio rifatto da zero
- Nuova home del dominio in stile Apple con pannelli di vetro: il **Quest 3 in 3D ruota con lo scroll**, si gira, mostra
  le lenti e ci si entra dentro; da lì i progetti a tutto schermo (Signs of the Elements, VR Garden, House Spawner,
  Hotel Room Viewer), poi scaffale di altri progetti, app AR in cornici telefono, chi sono/CV, contatti.
- Materiali presi da `Desktop\Videos` (480 MB → ~13 MB di clip; GLB 8,6 MB → 346 KB). Inglese/italiano con pulsante.
- Tolti dai contenuti: età, link Twitter vuoto, logo-card dei servizi. Kotoba non è linkata dal portfolio.
- Dettagli in `CLAUDE.md` §13. Pushato: `fc8996b`.
- Seconda passata: eliminati i vecchi file Bootstrap (`css js img fonts html vendor`); **tema chiaro/scuro** e **lingua**
  automatici dal dispositivo + pulsanti; **bordo a lente** nel passaggio tra progetti; tolto il promo GXR; rinominati
  "Repaint Reality" e "Custom 3D Interactions"; nuova sezione **"Lavoro fianco a fianco con l'AI"** (Claude).
- Terza passata: riquadro **lavoro attuale** (dal 2023 in Accurate, R&D, sede di Cesena: XR/VR in Unity, avatar AI con
  MetaHuman + Unreal Engine, video AI), loghi SVG inline, "The Room of Tech Innovations" chiuso nel 2023, sezione Lingue
  (italiano madrelingua, inglese B2, giapponese in studio per la prima certificazione). Pushato: `d51afd2`.
- Icona "PS" a lente di vetro (`assets/logo/`), corretti schermi da 320 px e telefono in orizzontale (`3b9343b`).
- Logo cambiato in **"SP"** ("PS" sembrava Photoshop): nel sito S piena vista attraverso una P di vetro spesso (render Cycles),
  nell'icona lettere nere su vetro bianco. Nuova sezione **motion capture** con clip e logo Blender (livello base). Pushato: `d5f69ca`.
- **Mobile**: con le animazioni disattivate nel telefono il sito restava fermo senza spiegazioni: ora c'è il pulsante "Attiva
  animazioni e video"; ripresa della scena 3D dopo il cambio app, video ritentati al primo tocco, foto del visore durante l'attesa.
- **Video rifatti dagli originali**: fino a 1080p su desktop, ritaglio verticale per i telefoni (`tools/encode-clips.py`). Pushato: `b90698b`.
- **Animazioni sempre attive** su mobile (anche con "riduci animazioni" o senza WebGL), pulsante per fermarle, diagnosi con `/#info`.
- Nuova parte **"Non solo realtà virtuale"**: Blender (mocap solo di sfondo), stampa 3D (miniatura "Critical Fail" che cresce sul piatto
  e si gira col dito), Premiere (schermata a pannelli). Pushato: `7904d28`.
- **Visore che ruota anche su smartphone**: al posto del 3D una sequenza di 132 fotogrammi (`assets/js/seq.js`, `tools/make-seq.cjs`).
- **Testi e ordine rivisti dall'owner**: realtà mista → virtuale → aumentata → "E questi sono alcuni dei miei lavori" → lente; nuovi testi per
  AR, interessi, stampa 3D, Critical Fail (cliente privato, da un disegno), editing video, AI. Tolti i link al video portfolio e a Fiverr. Pushato: `589d0e0`.
- **Rotazione fluida su smartphone**: 200 fotogrammi distribuiti sul movimento, fusi tra loro, caricamento progressivo; meno lavoro per ogni schermata.
- **Clip vere nei 7 progetti AR** (`tools/encode-ar.py`) al posto delle immagini; Hotel Room Viewer descritto come app per immagini a 360°.

- `5943543` (2026-12-22, pushato) — **Nuova sezione «Date, ore e prezzi»** (4ª card nella home, mazzo `c`, 100 card):
  giorni della settimana, mesi, giorni del mese 1-31, orari e prezzi, tutti insieme o per categoria. **Calendario** in
  giapponese (かな/漢字, irregolari in rosa) con il gioco **Trova la data** (mese → giorno → giorno della settimana, due
  versi) e **Quiz** a 4 risposte con trappole tipiche (さんひゃく, よんがつ…); serie e record separati. «Leggere orari e
  prezzi» spostato qui da GENKI. **GENKI**: scelta Parole e frasi / Solo parole (219) / Solo frasi (55). EN completo.

- *(commit successivo, 2026-12-24)* — **Kanji, «Difficili» e grammatica**: 15 kanji della Lezione 3 (libro pp. 304-305) nella
  sezione ora chiamata «Kana e kanji» (scelta Tutti / Hiragana / Katakana / Kanji) e in «Disegna i simboli»; pulsante
  **Difficile** su tutte le card + gruppo **Difficili** in ogni mazzo (anche in Elenco, Leggere, backup e sync). Ripasso:
  tabelle complete dei verbi (p. 87), particelle (p. 88), nuova parte «Lezione 3 · Kanji». Il workbook non è sul PC: la
  p. 133 non è stata controllata.

---

## 6. Stato attuale (aggiornato 2026-12-24)

- **Branch attivo:** `main` (pulito, allineato a `origin/main`; ultima punta pushata `5943543`).
- **Root del dominio:** portfolio nuovo (scena 3D del Quest 3 guidata dallo scroll, `assets/`), EN/IT.
- **`/sticker/`:** prototipo "Sticker Wall" dell'owner, pagina indipendente, adattata al telefono: formati fino a 3×3, scritte scontornate, pannelli scuri; flusso Aggiungi sticker → casella → creazione sul muro col pannello a schede → Paga.
- **`/kotoba/`:** Kotoba Swipe, PWA monofile. Mazzi: **Parole** (`w`), **Kana** (`kk` → hiragana+
  katakana a gruppi, **solo gojūon+dakuten = 71+71**, yōon spostati fuori), **GENKI** (`g`, ~173
  card → ora 274: Lezione 1, Uso comune, Lezione 2 fino a p.65/66, Numeri e saluti, Lezione 3 pp. 84-88).
- **Home:** solo i **4 blocchi** (Parole/Kana/GENKI/Date, ore e prezzi); ognuno apre un **hub** con le sue sottosezioni.
- **Sezioni/schermi:** `home, hub, setup, study, done, list, cards, ripasso, build, draw, reading,
  stories, story, mixed, yoon, dict, calendar, quiz`.
- **Feature principali attive:** studio a swipe (una mano, toggle R romaji), setup/filtri con
  gruppi e %, esercizi **Scrivi** (bidirezionale, hiragana + katakana a/ka/sa/ta/na/ha/ma/ra/wa),
  **Miscuglio** (Scrivi con hiragana + katakana mischiati; Scrivi e Miscuglio hanno serie + record
  separati) e **Disegna**, **Leggere** (orari/prezzi), **Storie e fumetti** (lista con
  lette/da leggere: 4 fumetti a pagine, 10 storie lunghe hira+kata, 28 storie brevi; tap-parola
  con romaji/traduzione/entrambi), **Frasi miste** (hira+kata), **Pronunce (yōon)** (parole a swipe + ripasso),
  **Dizionario** (con tastiera hiragana), **Ripasso GENKI** (schede Grammatica/Frasi/Tabelle, Lezione 1 + 2 fino a p.65/66 + Lezione 3 pp. 84-88),
  **15 kanji** (Lezione 3) nel mazzo Kana e kanji, gruppo **Difficili** in tutti i mazzi,
  **Date, ore e prezzi** (card a categorie, Calendario + Trova la data, Quiz), filtro parole/frasi in GENKI,
  **Le mie parole**, Export/Import JSON, **toggle lingua IT/EN** completo, tema chiaro/scuro,
  ombre profonde per dare rilievo ai blocchi.
- **APK Android (TWA):** v1.0.2 (versionCode 3), apre `/kotoba/`, aggiornamenti contenuto senza
  rebuild; **2 widget** (Frase giapponese, Kana) con dati da `kotoba/widget.json`. Progetto + keystore
  fuori dal repo (`D:\Kotoba-APK`).
- **Watchface Amazfit Bip 6:** `kotoba-watchface/` (Zepp OS) — ora, data, battiti, batteria + kana/frase
  casuale (solo hiragana/katakana, avanti/indietro con ‹ › o swipe) a ogni sguardo; v1.1; si installa con `zeus.cmd preview` + QR nell'app Zepp (vedi `CLAUDE.md` §12).
- **Feature rimosse/dismesse:** Canzoni/karaoke, Frase del giorno (IA Gemini), pagina "conti"
  spese. Codice morto innocuo lasciato in `index.html`: `RAW_PHRASES`, `RAW_KANJI`, `LESSONS`.

---

## 7. Note e trabocchetti da ricordare (oltre a `CLAUDE.md` §9)

- **`window.history` vs `history`**: esiste una variabile globale JS `history` (array undo dello
  studio), quindi la History API del browser va chiamata **sempre come `window.history`**.
- La **root del dominio è il portfolio CV**, non un'app foto: un errore passato restaurò per
  sbaglio "Retro Cam" dal branch `backup-sito-vecchio`; il portfolio giusto era a `3af1b33`.
- Gli id delle card GENKI devono essere **unici** (una collisione su `あの` fu risolta scrivendo
  i dimostrativi della Lezione 2 come `この〜/その〜/あの〜/どの〜`).
- Il vocabolario GENKI per-pagina è **basato sul GENKI standard**; il PDF del libro **non è su
  disco** — per rifinire pagine specifiche serve che l'owner lo ri-condivida.
- **i18n**: ogni nuovo testo italiano visibile va aggiunto come chiave a `TR` (valore inglese) e,
  se reso dinamicamente, avvolto in `L(...)`. Vedi `CLAUDE.md` §11.

---

## 8. Come aggiornare questo file (promemoria operativo)

1. Fai le tue modifiche al progetto come al solito.
2. **Aggiungi una voce in fondo alla §5 Timeline** (data, cosa hai fatto, hash se committato).
3. Se è cambiato lo stato, **aggiorna la §6**.
4. Aggiorna la data in cima alla §6 e, se serve, aggiungi trabocchetti alla §7.
5. `git add Claude_word.md` insieme al resto, committa in italiano (con la riga Co-Authored-By),
   **aspetta il "Pusha"** dell'owner prima di `git push`.

*Fine. Mantieni questo file vivo: è la memoria condivisa del progetto tra tutti i dispositivi.*

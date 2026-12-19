// Kotoba Watchface — Amazfit Bip 6 (390x450), Zepp OS.
// Ora (cifre native in Fredoka, anche in AOD), data, battiti, batteria e una
// carta di studio con un hiragana o katakana casuale a ogni accensione.
// Carta: tocco al centro = romaji (secondo tocco = kana nuovo);
// freccia/lato sinistro o swipe a destra = kana precedente;
// freccia/lato destro o swipe a sinistra = kana successivo.
import { KANA } from './data'

const GIORNI = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab']
const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']
const C_PINK = 0xff6f9f
const C_VIOLET = 0xb58cff
const C_GREEN = 0x4fa07a
const C_GREY = 0xaaaaaa
const C_DIM = 0x6e788c
const HIST_MAX = 30          // quanti kana si possono ripercorrere all'indietro
const KEEP_MS = 30 * 1000    // schermo spento per meno di 30 s e kana non svelato: resta lo stesso

const NORMAL = hmUI.show_level.ONLY_NORMAL
const ALWAYS = hmUI.show_level.ONLY_NORMAL | hmUI.show_level.ONAL_AOD

let W = {}
let S = {}
let hist = []      // carte viste: { c, ro, s, rev }
let idx = -1
let pausedAt = 0
let downX = null

function digits(dir) {
  const a = []
  for (let i = 0; i < 10; i++) a.push('images/' + dir + '/' + i + '.png')
  return a
}

// giorno della settimana (0 = domenica) senza dipendere dal fuso di Date()
function weekday(y, m, d) {
  const t = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4]
  if (m < 3) y -= 1
  return (y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + t[m - 1] + d) % 7
}

function now() {
  try { if (S.time && S.time.utc) return S.time.utc } catch (e) {}
  return Date.now()
}

function setText(w, s) {
  if (w) w.setProperty(hmUI.prop.TEXT, s)
}

function randomKana() {
  const last = idx >= 0 ? hist[idx].c : ''
  let k = null
  for (let t = 0; t < 5; t++) {
    k = KANA[Math.floor(Math.random() * KANA.length)]
    if (k[0] !== last) break
  }
  return { c: k[0], ro: k[1], s: k[2], rev: false }
}

function renderCard() {
  const card = hist[idx]
  if (!card) return
  const kata = card.s === 'k'
  W.label.setProperty(hmUI.prop.MORE, {
    x: 60, y: 204, w: 270, h: 30, color: kata ? C_VIOLET : C_PINK, text_size: 22,
    align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
    text: kata ? 'KATAKANA' : 'HIRAGANA'
  })
  setText(W.kana, card.c)
  if (card.rev) {
    setText(W.answer, card.ro)
    W.answer.setProperty(hmUI.prop.COLOR, C_GREEN)
  } else {
    setText(W.answer, 'tocca per la soluzione')
    W.answer.setProperty(hmUI.prop.COLOR, C_DIM)
  }
  W.prev.setProperty(hmUI.prop.VISIBLE, idx > 0)
}

function nextCard() {
  if (idx < hist.length - 1) {
    idx++
  } else {
    hist.push(randomKana())
    if (hist.length > HIST_MAX) hist.shift()
    idx = hist.length - 1
  }
  renderCard()
}

function prevCard() {
  if (idx > 0) {
    idx--
    renderCard()
  }
}

function tapCenter() {
  const card = hist[idx]
  if (!card) return
  if (!card.rev) {
    card.rev = true
    renderCard()
  } else {
    nextCard()
  }
}

// swipe orizzontale sulla carta (se il sistema lo lascia passare al quadrante)
function onDown(info) {
  downX = info && typeof info.x === 'number' ? info.x : null
}
function swiped(info) {
  if (downX === null || !info || typeof info.x !== 'number') return false
  const dx = info.x - downX
  downX = null
  if (dx > 40) { prevCard(); return true }
  if (dx < -40) { nextCard(); return true }
  return false
}

function tapZone(x, w, src, onTap) {
  const z = hmUI.createWidget(hmUI.widget.IMG, {
    x: x, y: 196, w: w, h: 192, src: src, show_level: NORMAL
  })
  z.addEventListener(hmUI.event.CLICK_DOWN, onDown)
  z.addEventListener(hmUI.event.CLICK_UP, function (info) {
    if (!swiped(info)) onTap()
  })
  return z
}

function updateDate() {
  const t = S.time
  if (!t) return
  setText(W.date, GIORNI[weekday(t.year, t.month, t.day)] + ' ' + t.day + ' ' + MESI[t.month - 1])
}

function updateBattery() {
  const b = S.battery
  if (!b) return
  const pct = Math.max(0, Math.min(100, b.current || 0))
  setText(W.batt, pct + '%')
  W.battFill.setProperty(hmUI.prop.MORE, {
    x: 283, y: 413, w: Math.max(2, Math.round(26 * pct / 100)), h: 14, radius: 2,
    color: pct <= 20 ? 0xff5050 : 0xffffff
  })
}

function updateHeart() {
  const h = S.heart
  if (!h) return
  const v = h.last
  setText(W.heart, v && v > 0 ? String(v) : '--')
}

function refreshAll() {
  updateDate()
  updateBattery()
  updateHeart()
}

WatchFace({
  onInit() {},

  build() {
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 0, y: 0, w: 390, h: 450, color: 0x000000, show_level: ALWAYS
    })

    // ora: cifre native (si aggiornano da sole, anche nello schermo sempre acceso)
    hmUI.createWidget(hmUI.widget.IMG_TIME, {
      hour_zero: 1,
      hour_startX: 48,
      hour_startY: 34,
      hour_array: digits('h'),
      hour_space: 4,
      minute_zero: 1,
      minute_startX: 214,
      minute_startY: 34,
      minute_array: digits('m'),
      minute_space: 4,
      show_level: ALWAYS
    })
    hmUI.createWidget(hmUI.widget.IMG, {
      x: 180, y: 34, src: 'images/colon.png', show_level: ALWAYS
    })

    W.date = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 20, y: 146, w: 350, h: 40, color: C_GREY, text_size: 28,
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text: '', show_level: NORMAL
    })

    // carta di studio
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 20, y: 196, w: 350, h: 192, radius: 28, color: 0x1c2433, show_level: NORMAL
    })
    W.label = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 60, y: 204, w: 270, h: 30, color: C_PINK, text_size: 22,
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text: '', show_level: NORMAL
    })
    W.kana = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 70, y: 232, w: 250, h: 100, color: 0xffffff, text_size: 84,
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text: '', show_level: NORMAL
    })
    W.answer = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 60, y: 332, w: 270, h: 46, color: C_DIM, text_size: 22,
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text: '', show_level: NORMAL
    })
    W.prev = hmUI.createWidget(hmUI.widget.IMG, {
      x: 36, y: 275, src: 'images/prev.png', show_level: NORMAL
    })
    hmUI.createWidget(hmUI.widget.IMG, {
      x: 336, y: 275, src: 'images/next.png', show_level: NORMAL
    })

    // zone di tocco: sinistra = indietro, centro = soluzione, destra = avanti
    tapZone(20, 90, 'images/tap_side.png', prevCard)
    tapZone(110, 170, 'images/tap_mid.png', tapCenter)
    tapZone(280, 90, 'images/tap_side.png', nextCard)

    // battiti (cuore) e batteria, rientrati dai bordi curvi
    hmUI.createWidget(hmUI.widget.IMG, {
      x: 80, y: 407, src: 'images/heart.png', show_level: NORMAL
    })
    W.heart = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 112, y: 402, w: 90, h: 36, color: C_PINK, text_size: 26,
      align_h: hmUI.align.LEFT, align_v: hmUI.align.CENTER_V,
      text: '--', show_level: NORMAL
    })
    W.batt = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 186, y: 402, w: 88, h: 36, color: 0xffffff, text_size: 26,
      align_h: hmUI.align.RIGHT, align_v: hmUI.align.CENTER_V,
      text: '', show_level: NORMAL
    })
    hmUI.createWidget(hmUI.widget.STROKE_RECT, {
      x: 280, y: 410, w: 32, h: 20, radius: 4, line_width: 2, color: 0xffffff,
      show_level: NORMAL
    })
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 312, y: 416, w: 3, h: 8, color: 0xffffff, show_level: NORMAL
    })
    W.battFill = hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 283, y: 413, w: 26, h: 14, radius: 2, color: 0xffffff, show_level: NORMAL
    })

    // sensori
    try { S.time = hmSensor.createSensor(hmSensor.id.TIME) } catch (e) {}
    try { S.battery = hmSensor.createSensor(hmSensor.id.BATTERY) } catch (e) {}
    try { S.heart = hmSensor.createSensor(hmSensor.id.HEART) } catch (e) {}
    try { S.battery.addEventListener(hmSensor.event.CHANGE, updateBattery) } catch (e) {}
    try { S.heart.addEventListener(hmSensor.event.LAST, updateHeart) } catch (e) {}
    try { S.time.addEventListener(S.time.event.DAYCHANGE, updateDate) } catch (e) {}

    // schermo riacceso: kana nuovo (quello di prima resta raggiungibile con ‹),
    // ma se lo schermo è stato spento pochi secondi e non l'avevi ancora svelato resta lo stesso
    hmUI.createWidget(hmUI.widget.WIDGET_DELEGATE, {
      resume_call: function () {
        refreshAll()
        const card = hist[idx]
        const short = pausedAt && now() - pausedAt < KEEP_MS
        if (card && short && !card.rev) renderCard()
        else nextCard()
      },
      pause_call: function () {
        pausedAt = now()
      }
    })

    refreshAll()
    nextCard()
  },

  onDestroy() {}
})

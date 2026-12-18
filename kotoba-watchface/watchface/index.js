// Kotoba Watchface — Amazfit Bip 6 (390x450), Zepp OS.
// Ora (cifre native, anche in AOD), data, battiti, batteria e una carta di
// studio: a ogni accensione dello schermo un kana o una frase casuale.
// Tocca la carta = mostra romaji/traduzione; tocca di nuovo = carta nuova.
import { PHRASES, KANA } from './data'

const GIORNI = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab']
const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']
const C_PINK = 0xff6f9f
const C_VIOLET = 0xb58cff
const C_BLUE = 0x2b9fda
const C_GREEN = 0x4fa07a
const C_GREY = 0xaaaaaa
const C_DIM = 0x6e788c

const NORMAL = hmUI.show_level.ONLY_NORMAL

let W = {}
let S = {}
let card = null
let revealed = false
let lastKey = ''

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

function setText(w, s) {
  if (w) w.setProperty(hmUI.prop.TEXT, s)
}

function show(w, v) {
  if (w) w.setProperty(hmUI.prop.VISIBLE, v)
}

function pickCard() {
  let c = null
  for (let tries = 0; tries < 5; tries++) {
    if (Math.random() < 0.55) {
      const k = KANA[Math.floor(Math.random() * KANA.length)]
      c = { type: k[2] === 'k' ? 'k' : 'h', jp: k[0], ro: k[1], it: '' }
    } else {
      const p = PHRASES[Math.floor(Math.random() * PHRASES.length)]
      c = { type: 'p', jp: p[0], ro: p[1], it: p[2] }
    }
    if (c.jp !== lastKey) break
  }
  lastKey = c.jp
  return c
}

function renderCard() {
  if (!card) return
  const isKana = card.type !== 'p'
  const label = card.type === 'h' ? 'HIRAGANA' : card.type === 'k' ? 'KATAKANA' : 'FRASE'
  const color = card.type === 'h' ? C_PINK : card.type === 'k' ? C_VIOLET : C_BLUE
  W.label.setProperty(hmUI.prop.MORE, {
    x: 20, y: 204, w: 350, h: 30, color: color, text_size: 22,
    align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V, text: label
  })
  setText(W.kana, isKana ? card.jp : '')
  setText(W.phrase, isKana ? '' : card.jp)
  show(W.kana, isKana)
  show(W.phrase, !isKana)
  if (revealed) {
    setText(W.answer, isKana ? card.ro : card.ro + '\n' + card.it)
    W.answer.setProperty(hmUI.prop.COLOR, C_GREEN)
  } else {
    setText(W.answer, 'tocca per la soluzione')
    W.answer.setProperty(hmUI.prop.COLOR, C_DIM)
  }
}

function newCard() {
  card = pickCard()
  revealed = false
  renderCard()
}

function updateDate() {
  const t = S.time
  if (!t) return
  const wd = weekday(t.year, t.month, t.day)
  setText(W.date, GIORNI[wd] + ' ' + t.day + ' ' + MESI[t.month - 1])
}

function updateBattery() {
  const b = S.battery
  if (!b) return
  const pct = Math.max(0, Math.min(100, b.current || 0))
  setText(W.batt, pct + '%')
  const w = Math.max(2, Math.round(28 * pct / 100))
  W.battFill.setProperty(hmUI.prop.MORE, {
    x: 342, y: 413, w: w, h: 14, radius: 2,
    color: pct <= 20 ? 0xff5050 : 0xffffff
  })
}

function updateHeart() {
  const h = S.heart
  if (!h) return
  const v = h.last
  setText(W.heart, (v && v > 0 ? v : '--') + ' bpm')
}

function refreshAll() {
  updateDate()
  updateBattery()
  updateHeart()
}

WatchFace({
  onInit() {},

  build() {
    // sfondo nero (anche in AOD)
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 0, y: 0, w: 390, h: 450, color: 0x000000,
      show_level: hmUI.show_level.ONLY_NORMAL | hmUI.show_level.ONAL_AOD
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
      show_level: hmUI.show_level.ONLY_NORMAL | hmUI.show_level.ONAL_AOD
    })
    hmUI.createWidget(hmUI.widget.IMG, {
      x: 180, y: 34, src: 'images/colon.png',
      show_level: hmUI.show_level.ONLY_NORMAL | hmUI.show_level.ONAL_AOD
    })

    // data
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
      x: 20, y: 204, w: 350, h: 30, color: C_PINK, text_size: 22,
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text: '', show_level: NORMAL
    })
    W.kana = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 20, y: 232, w: 350, h: 100, color: 0xffffff, text_size: 84,
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text: '', show_level: NORMAL
    })
    W.phrase = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 34, y: 236, w: 322, h: 92, color: 0xffffff, text_size: 30,
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text_style: hmUI.text_style.WRAP,
      text: '', show_level: NORMAL
    })
    W.answer = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 30, y: 330, w: 330, h: 54, color: C_DIM, text_size: 21,
      align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
      text_style: hmUI.text_style.WRAP,
      text: '', show_level: NORMAL
    })
    // area trasparente sopra la carta per il tocco
    W.tap = hmUI.createWidget(hmUI.widget.IMG, {
      x: 20, y: 196, w: 350, h: 192, src: 'images/tap.png', show_level: NORMAL
    })
    W.tap.addEventListener(hmUI.event.CLICK_UP, function () {
      if (!revealed) {
        revealed = true
        renderCard()
      } else {
        newCard()
      }
    })

    // battiti (sinistra) e batteria (destra)
    W.heart = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 40, y: 402, w: 170, h: 36, color: C_PINK, text_size: 26,
      align_h: hmUI.align.LEFT, align_v: hmUI.align.CENTER_V,
      text: '-- bpm', show_level: NORMAL
    })
    W.batt = hmUI.createWidget(hmUI.widget.TEXT, {
      x: 200, y: 402, w: 132, h: 36, color: 0xffffff, text_size: 26,
      align_h: hmUI.align.RIGHT, align_v: hmUI.align.CENTER_V,
      text: '', show_level: NORMAL
    })
    hmUI.createWidget(hmUI.widget.STROKE_RECT, {
      x: 339, y: 410, w: 34, h: 20, radius: 4, line_width: 2, color: 0xffffff,
      show_level: NORMAL
    })
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 373, y: 416, w: 3, h: 8, color: 0xffffff, show_level: NORMAL
    })
    W.battFill = hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 342, y: 413, w: 28, h: 14, radius: 2, color: 0xffffff, show_level: NORMAL
    })

    // sensori
    try { S.time = hmSensor.createSensor(hmSensor.id.TIME) } catch (e) {}
    try { S.battery = hmSensor.createSensor(hmSensor.id.BATTERY) } catch (e) {}
    try { S.heart = hmSensor.createSensor(hmSensor.id.HEART) } catch (e) {}
    try { S.battery.addEventListener(hmSensor.event.CHANGE, updateBattery) } catch (e) {}
    try { S.heart.addEventListener(hmSensor.event.LAST, updateHeart) } catch (e) {}
    try { S.time.addEventListener(S.time.event.DAYCHANGE, updateDate) } catch (e) {}

    // ogni volta che lo schermo si riaccende: carta nuova + dati aggiornati
    hmUI.createWidget(hmUI.widget.WIDGET_DELEGATE, {
      resume_call: function () {
        refreshAll()
        newCard()
      }
    })

    refreshAll()
    newCard()
  },

  onDestroy() {}
})

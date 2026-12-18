// Genera watchface/data.js dalle frasi e dai kana di kotoba/widget.json
// (lo stesso file usato dai widget Android).
// Uso: node tools/gen-data.js   (dalla cartella kotoba-watchface)
const fs = require('fs')
const path = require('path')
const src = path.join(__dirname, '..', '..', 'kotoba', 'widget.json')
const out = path.join(__dirname, '..', 'watchface', 'data.js')
const d = JSON.parse(fs.readFileSync(src, 'utf8'))
const P = d.phrases.map(p => [p.jp, p.ro, p.it])
const K = d.kana.map(k => [k.c, k.ro, k.s])
fs.writeFileSync(out,
  '// Generato da tools/gen-data.js — non modificare a mano\n' +
  'export const PHRASES = ' + JSON.stringify(P) + '\n' +
  'export const KANA = ' + JSON.stringify(K) + '\n', 'utf8')
console.log('frasi', P.length, 'kana', K.length)

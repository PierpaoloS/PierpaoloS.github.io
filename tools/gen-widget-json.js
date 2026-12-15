// Genera kotoba/widget.json (dati per i widget Android) da: frasi tipiche + MIXED + KANA_ROWS di index.html
// Uso: node tools/gen-widget-json.js kotoba/index.html kotoba/widget.json   (poi copia anche in D:\Kotoba-APK\app\src\main\res\raw\widget_data.json se ricompili l APK)
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const grab = name => {
  const a = html.indexOf('const ' + name + ' = [');
  let i = html.indexOf('[', a), d = 0, j = i;
  for (; j < html.length; j++) { if (html[j] === '[') d++; else if (html[j] === ']') { d--; if (!d) break; } }
  return eval(html.slice(i, j + 1));
};
const KANA_ROWS = grab('KANA_ROWS'), MIXED = grab('MIXED');

// frasi tipiche (kana con spazi tra le parole, come nell'app) — [giapponese, romaji, italiano]
const TYPICAL = [
  ['おはよう ございます。', 'Ohayou gozaimasu.', 'Buongiorno.'],
  ['こんにちは。', 'Konnichiwa.', 'Ciao / buon pomeriggio.'],
  ['こんばんは。', 'Konbanwa.', 'Buonasera.'],
  ['おやすみなさい。', 'Oyasuminasai.', 'Buonanotte.'],
  ['ありがとう ございます。', 'Arigatou gozaimasu.', 'Grazie (cortese).'],
  ['どう いたしまして。', 'Dou itashimashite.', 'Prego (risposta a grazie).'],
  ['すみません。', 'Sumimasen.', 'Mi scusi / permesso.'],
  ['ごめんなさい。', 'Gomennasai.', 'Scusa / mi dispiace.'],
  ['はじめまして。', 'Hajimemashite.', 'Piacere (prima volta che ci si incontra).'],
  ['よろしく おねがいします。', 'Yoroshiku onegaishimasu.', 'Piacere / conto su di te.'],
  ['おげんきですか。', 'Ogenki desu ka.', 'Come stai?'],
  ['はい、げんきです。', 'Hai, genki desu.', 'Sì, sto bene.'],
  ['いただきます。', 'Itadakimasu.', 'Buon appetito (prima di mangiare).'],
  ['ごちそうさまでした。', 'Gochisousama deshita.', 'Grazie del pasto (dopo aver mangiato).'],
  ['いってきます。', 'Ittekimasu.', 'Vado e torno (quando esci di casa).'],
  ['いってらっしゃい。', 'Itterasshai.', 'Vai e torna (a chi esce).'],
  ['ただいま。', 'Tadaima.', 'Sono a casa! (quando rientri)'],
  ['おかえりなさい。', 'Okaerinasai.', 'Bentornato.'],
  ['おつかれさまです。', 'Otsukaresama desu.', 'Buon lavoro / grazie della fatica.'],
  ['しつれいします。', 'Shitsurei shimasu.', 'Con permesso (entrando o uscendo).'],
  ['どうぞ。', 'Douzo.', 'Prego, faccia pure.'],
  ['じゃあ、また。', 'Jaa, mata.', 'Allora, ci vediamo.'],
  ['また あした。', 'Mata ashita.', 'A domani.'],
  ['さようなら。', 'Sayounara.', 'Arrivederci.'],
  ['わかりません。', 'Wakarimasen.', 'Non capisco.'],
  ['わかりました。', 'Wakarimashita.', 'Ho capito / va bene.'],
  ['もう いちど おねがいします。', 'Mou ichido onegaishimasu.', 'Ancora una volta, per favore.'],
  ['ゆっくり おねがいします。', 'Yukkuri onegaishimasu.', 'Più piano, per favore.'],
  ['ちょっと まって ください。', 'Chotto matte kudasai.', 'Aspetti un attimo, per favore.'],
  ['だいじょうぶです。', 'Daijoubu desu.', 'Va tutto bene / non c\'è problema.'],
  ['これは いくらですか。', 'Kore wa ikura desu ka.', 'Quanto costa questo?'],
  ['これを ください。', 'Kore o kudasai.', 'Mi dia questo, per favore.'],
  ['おかいけい おねがいします。', 'Okaikei onegaishimasu.', 'Il conto, per favore.'],
  ['みずを ください。', 'Mizu o kudasai.', 'Dell\'acqua, per favore.'],
  ['メニューを ください。', 'Menyuu o kudasai.', 'Il menù, per favore.'],
  ['とても おいしいです。', 'Totemo oishii desu.', 'È buonissimo.'],
  ['おなかが すきました。', 'Onaka ga sukimashita.', 'Ho fame.'],
  ['トイレは どこですか。', 'Toire wa doko desu ka.', 'Dov\'è il bagno?'],
  ['えきは どこですか。', 'Eki wa doko desu ka.', 'Dov\'è la stazione?'],
  ['まっすぐ いって ください。', 'Massugu itte kudasai.', 'Vada dritto, per favore.'],
  ['みぎに まがって ください。', 'Migi ni magatte kudasai.', 'Giri a destra, per favore.'],
  ['いま なんじですか。', 'Ima nanji desu ka.', 'Che ore sono adesso?'],
  ['ごご さんじです。', 'Gogo sanji desu.', 'Sono le tre del pomeriggio.'],
  ['きょうは いい てんきですね。', 'Kyou wa ii tenki desu ne.', 'Oggi è una bella giornata, eh.'],
  ['きょうは さむいですね。', 'Kyou wa samui desu ne.', 'Oggi fa freddo, eh.'],
  ['きょうは あついですね。', 'Kyou wa atsui desu ne.', 'Oggi fa caldo, eh.'],
  ['あめが ふって います。', 'Ame ga futte imasu.', 'Sta piovendo.'],
  ['わたしは イタリアじんです。', 'Watashi wa itariajin desu.', 'Sono italiano.'],
  ['にほんごを べんきょうして います。', 'Nihongo o benkyou shite imasu.', 'Sto studiando giapponese.'],
  ['にほんごは すこし だけです。', 'Nihongo wa sukoshi dake desu.', 'Parlo solo un po\' di giapponese.'],
  ['えいごを はなせますか。', 'Eigo o hanasemasu ka.', 'Sa parlare inglese?'],
  ['なまえは なんですか。', 'Namae wa nan desu ka.', 'Come ti chiami?'],
  ['しゅみは なんですか。', 'Shumi wa nan desu ka.', 'Qual è il tuo hobby?'],
  ['にほんが だいすきです。', 'Nihon ga daisuki desu.', 'Adoro il Giappone.'],
  ['たのしかったです。', 'Tanoshikatta desu.', 'È stato divertente.'],
  ['がんばって ください。', 'Ganbatte kudasai.', 'Forza! / Ce la puoi fare!'],
  ['ほんとうですか。', 'Hontou desu ka.', 'Davvero?'],
  ['そうですね。', 'Sou desu ne.', 'È vero / già.'],
  ['すごいですね。', 'Sugoi desu ne.', 'Fantastico!'],
  ['かわいいですね。', 'Kawaii desu ne.', 'Che carino!'],
  ['おめでとう ございます。', 'Omedetou gozaimasu.', 'Congratulazioni / auguri.'],
  ['きを つけて。', 'Ki o tsukete.', 'Stai attento / fai buon viaggio.'],
  ['また きて ください。', 'Mata kite kudasai.', 'Torni a trovarci.'],
  ['でんしゃは なんじに きますか。', 'Densha wa nanji ni kimasu ka.', 'A che ora arriva il treno?'],
  ['きっぷを いちまい ください。', 'Kippu o ichimai kudasai.', 'Un biglietto, per favore.'],
  ['しゃしんを とっても いいですか。', 'Shashin o tottemo ii desu ka.', 'Posso fare una foto?'],
];

const phrases = TYPICAL.map(([jp, ro, it]) => ({ jp, ro, it }))
  .concat(MIXED.map(m => ({ jp: m.jp, ro: m.ro, it: m.it })));
const kana = [];
KANA_ROWS.filter(r => r.lab.indexOf('Yōon') !== 0).forEach(r => {
  r.h.forEach((c, i) => kana.push({ c, ro: r.r[i], s: 'h', g: r.id }));
  r.k.forEach((c, i) => kana.push({ c, ro: r.r[i], s: 'k', g: r.id }));
});
const out = { v: 1, updated: new Date().toISOString().slice(0, 10), phrases, kana };
fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1) + '\n');
console.log('frasi', phrases.length, 'kana', kana.length);

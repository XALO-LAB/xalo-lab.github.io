// Keşif defteri ve ses. Bulunanlar bu tarayıcıda saklanır.
import { CANAVAR } from "./canavarlar.js";

const KESIFLER = [
  ...Object.entries(CANAVAR).map(([id, c]) => [id, c.ad, "Topu hızlı fırlat, bir yere çarpsın.", c.bilgi]),
  ["yakala", "Yakaladın", "Topu bir slime'a, kediye ya da canavara fırlat.", "Dolu topa tıkla veya fırlat, geri çıkar."],
  ["adamtop", "Sahibini yakaladın", "Topu bir de adama dene.", "Topa tıkla, çıksın."],
  ["sapka", "Şapka uçtu", "Adamı biraz sars.", "Merak etme, arayıp bulur."],
  ["kacti", "Kaçtı", "Her yakalama tutmaz.", "Kaçanı bir daha dene, her seferinde kolaylaşır."],
  ["sapan", "Sapan", "Yuvadan tut, ger, bırak.", "Eldeki her şey yuvaya konur. Direğinden tutup taşı."],
  ["kir", "Delip geçti", "Sapanı sonuna kadar gerip harfe nişan al.", "Yazı sonra kendini onarır."],
  ["sap", "Şap", "Slime'ı duvara hızla çarp.", "Yapışır, sonra aşağı süzülür."],
  ["sev", "Mırıltı", "Kediye nazikçe tıkla.", "Bir süre elinden kaçmaz."],
  ["yutma", "Ham", "Slime'ı birinin üstüne at.", "Çiğner, sonra tükürür."],
  ["terlik", "Terlik", "Adamın sevgilisini gıdıkla. Durma.", "Atar, sonra gidip giyer."],
  ["buse", "Öpünce geçti", "Adamı biraz hırpala, sevgilisine bırak.", "Morluklar öpücükle iyileşir."],
  ["kalp", "Kalp", "Aralarından çıkan kalbe dokun.", "Büyük kalpten küçükler çıkar."],
  ["cicekli", "Saçında çiçek", "Kızın yakınında çiçek açtır.", "Koparıp saçına takar."],
  ["omuz", "Baş köşe", "Kedi bazen adamı sever.", "Tepesinde dünyayı gezer."],
  ["sivi", "Akışkan slime", "Slime'ın üstüne su dök.", "Islanınca yayılır, damlar, sonra kurur."],
  ["tas", "Taş slime", "Slime'ın üstüne kum dök.", "Su dökersen yumuşar."],
  ["kabuk", "Kabuğundan çıktı", "Taş slime'a tıkla ya da onu yere çarp.", "İçinden taptaze çıktı."],
  ["birles", "Dev slime", "Islak iki slime'ı yan yana getir.", "Tıklarsan yine ikiye ayrılır."],
  ["cicek", "Bahçe", "Tohum ek, sula, bekle.", "Tohum suyu içtikçe uzar."],
  ["yangin", "Yangın", "Bitkiyi ateşe ver.", "Alev bitkiden bitkiye atlar."],
  ["buhar", "Buhar", "Ateşin üstüne su dök.", "İkisi de yok olur."],
  ["zincir", "Zincirleme", "İki bombayı yan yana koy.", "Biri patlayınca öteki beklemez."],
  ["nakavt", "Nakavt", "Adama tıkla. Durma.", "Ayılınca bunu yanına bırakmaz."],
  ["pervane", "Pervane", "X yerinde duramaz.", "Yanındakileri savurur."],
  ["roket", "Roket", "İlk A'nın bacakları ısınıyor.", "Giden geri gelir."],
  ["mancinik", "Mancınık", "İlk L'nin ayağına bir şey koy.", "Ne koyarsan fırlatır."],
  ["delik", "Kara delik", "O'nun içi boş mu sandın?", "Yuttuğunu geri verir."],
  ["lazer", "Lazer", "İkinci L parlamak istiyor.", "Sekerek ilerler."],
  ["ucus", "Ağırlıksız", "İkinci A dünyayı ters görür.", "Sıkı tutun."],
  ["parti", "Parti", "B'nin ritmi var.", "Sesi açarsan daha iyi."],
  ["goz", "Göz", "Bir süre hiçbir şeye dokunma.", "O seni izliyordu."],
  ["onarim", "Onarım", "Harfleri patlat ve bekle.", "Yazı kendini toplar."],
  ["salla", "Çalkantı", "Tarayıcı penceresini sürükle.", "İçerisi de sallanır."],
  ["final", "XALO LAB", "Adını baştan sona, harf harf söyle.", "Harfler artık altın."],
  ["erime", "Eridiler", "Güneş uzun süre tepede kalsın.", "Üstlerine su dök ya da güneşe tıkla."],
  ["yagmur", "Yaz yağmuru", "Sıcağa dayanabildiğin kadar dayan.", "Yıldırım kumu cama çevirir."],
  ["firtina", "Kar fırtınası", "Gece uzadıkça hava soğur.", "Ateş yakan üşümez."],
  ["dondu", "Buz kesti", "Fırtınada kıpırdamayan donar.", "Buzu tıklayarak ya da vurarak kır."],
  ["kartopu", "Kartopu", "Yerdeki kara bas, tut, yuvarla.", "Yuvarlandıkça büyür. Sapana da konur."],
  ["kardan", "Kardan adam", "Büyük bir kartopunu diğerinin üstüne bırak.", "Güneşi sevmez."],
  ["gece", "Gece", "Güneşe tıkla.", "Aya tıklarsan sabah olur."],
];
const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* Gizli pencere */ } };

const bulunan = new Set(oku("xalo.kesif", []));
const dugme = document.getElementById("defterAc"), defter = document.getElementById("defter"), haber = document.getElementById("haber");
let zaman;
function yenile() {
  dugme.textContent = `Keşifler ${KESIFLER.filter(([id]) => bulunan.has(id)).length}/${KESIFLER.length}`;
  defter.querySelector("ul").replaceChildren(...KESIFLER.map(([id, ad, ipucu, bilgi]) => {
    const li = document.createElement("li"), b = document.createElement("strong"), s = document.createElement("span"), var_ = bulunan.has(id);
    li.className = var_ ? "bulundu" : "";
    b.textContent = var_ ? ad : "Bulunmadı";
    s.textContent = var_ ? bilgi : ipucu;
    li.append(b, s);
    return li;
  }));
}
export function kesfet(id) {
  const k = KESIFLER.find((x) => x[0] === id);
  if (!k || bulunan.has(id)) return;
  bulunan.add(id);
  yaz("xalo.kesif", [...bulunan]);
  yenile();
  haber.textContent = k[1];
  haber.classList.add("acik");
  clearTimeout(zaman);
  zaman = setTimeout(() => haber.classList.remove("acik"), 2600);
  cal("kesif");
}
dugme.addEventListener("click", () => defter.showModal());
defter.addEventListener("click", (e) => { if (e.target === defter) defter.close(); });
yenile();

// ---- Ses: dosya yok, tarayıcıda üretilir. Kapalı başlar. ----
let acik = false, ses = null;
const sonCalma = {};
const sesDugme = document.getElementById("ses");
sesDugme.addEventListener("click", () => {
  acik = !acik;
  sesDugme.setAttribute("aria-pressed", acik);
  sesDugme.textContent = acik ? "Ses açık" : "Ses kapalı";
  if (acik) { ses ??= new AudioContext(); ses.resume(); cal("kesif"); }
});
function ton(f1, f2, sure, tur = "square", guc = 0.05, gec = 0) {
  const t = ses.currentTime + gec, o = ses.createOscillator(), g = ses.createGain();
  o.type = tur;
  o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + sure);
  g.gain.setValueAtTime(guc, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  o.connect(g).connect(ses.destination);
  o.start(t);
  o.stop(t + sure);
}
function hisirti(sure, frekans, guc) {
  const n = ses.sampleRate * sure, b = ses.createBuffer(1, n, ses.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const k = ses.createBufferSource(), f = ses.createBiquadFilter(), g = ses.createGain();
  k.buffer = b;
  f.type = "lowpass";
  f.frequency.value = frekans;
  g.gain.value = guc;
  k.connect(f).connect(g).connect(ses.destination);
  k.start();
}
const SESLER = {
  sek: (v = 2) => ton(180 + v * 30, 90, 0.08, "triangle", Math.min(0.12, v * 0.025)),
  zip: () => ton(220, 520, 0.12, "sine", 0.06),
  vur: () => { ton(320, 70, 0.12, "square", 0.05); hisirti(0.08, 1800, 0.12); },
  patla: () => { hisirti(0.7, 700, 0.5); ton(110, 30, 0.5, "sine", 0.25); },
  sicra: () => hisirti(0.25, 2600, 0.12),
  buhar: () => hisirti(0.3, 6000, 0.05),
  ac: () => { ton(400, 1200, 0.15, "square", 0.04); ton(800, 1600, 0.2, "square", 0.03, 0.08); },
  cekim: () => ton(1400, 260, 0.7, "square", 0.04),
  kapan: () => { ton(900, 300, 0.06, "square", 0.05); hisirti(0.05, 4000, 0.15); },
  tik: () => ton(260, 200, 0.09, "square", 0.05),
  yakala: () => [659, 784, 1047].forEach((f, i) => ton(f, f, 0.14, "square", 0.045, i * 0.1)),
  kacti: () => { hisirti(0.2, 3000, 0.25); ton(300, 900, 0.2, "square", 0.04); },
  sapan: (h = 8) => { ton(160 + h * 20, 60, 0.18, "sawtooth", 0.06); hisirti(0.2, 1200 + h * 150, 0.12); },
  tak: () => ton(240, 340, 0.06, "triangle", 0.08),
  kir: () => { hisirti(0.35, 1500, 0.4); ton(140, 50, 0.2, "square", 0.08); },
  sap: () => { hisirti(0.18, 900, 0.3); ton(260, 90, 0.15, "sine", 0.12); },
  tis: () => { hisirti(0.8, 9000, 0.16); },
  pati: () => { hisirti(0.08, 5000, 0.2); ton(500, 300, 0.06, "triangle", 0.06); },
  kavga: () => { hisirti(0.15, 5000, 0.2); ton(500 + Math.random() * 500, 300, 0.2, "sawtooth", 0.05); },
  ruzgar: (g = 0.5) => hisirti(1.3, 350 + g * 500, 0.1 + g * 0.12),
  gok: () => { hisirti(1.6, 260, 0.6); hisirti(0.12, 5000, 0.35); },
  buzkir: () => { hisirti(0.15, 8000, 0.25); ton(2200, 900, 0.1, "triangle", 0.05); },
  dondu: () => [1800, 2300, 2900].forEach((f, i) => ton(f, f, 0.12, "sine", 0.03, i * 0.05)),
  erime: () => ton(420, 90, 0.7, "sine", 0.07),
  kardan: () => [523, 659, 784].forEach((f, i) => ton(f, f, 0.18, "triangle", 0.08, i * 0.12)),
  sapka: () => ton(400, 900, 0.15, "sine", 0.06),
  miyav: () => { ton(520, 860, 0.16, "triangle", 0.09); ton(860, 420, 0.32, "triangle", 0.09, 0.15); },
  opus: () => ton(700, 1500, 0.09, "sine", 0.07),
  buse: () => [784, 988, 1319].forEach((f, i) => ton(f, f, 0.12, "sine", 0.06, i * 0.09)),
  kalp: () => ton(900, 1800, 0.08, "triangle", 0.07),
  cicekli: () => [880, 1175].forEach((f, i) => ton(f, f, 0.14, "sine", 0.06, i * 0.1)),
  terlik: () => { hisirti(0.25, 2400, 0.2); ton(300, 700, 0.2, "triangle", 0.06); },
  flas: () => { hisirti(0.05, 7000, 0.3); ton(2400, 1200, 0.06, "square", 0.03); },
  sev: () => { for (let i = 0; i < 10; i++) ton(62, 48, 0.07, "sawtooth", 0.05, i * 0.08); },
  mir: () => SESLER.sev(),
  yutma: () => { ton(300, 80, 0.25, "sine", 0.16); hisirti(0.15, 700, 0.2); },
  cigne: () => ton(170 + Math.random() * 60, 100, 0.09, "sine", 0.08),
  tukur: () => { ton(120, 620, 0.16, "sine", 0.16); hisirti(0.2, 1600, 0.25); },
  kabuk: () => hisirti(0.2, 3500, 0.2),
  birles: () => ton(140, 420, 0.35, "sine", 0.12),
  ez: () => { ton(90, 35, 0.3, "sine", 0.25); hisirti(0.25, 400, 0.3); },
  nakavt: () => [500, 420, 340, 200].forEach((f, i) => ton(f, f * 0.9, 0.16, "square", 0.04, i * 0.15)),
  volt: () => ton(1800, 200, 0.18, "sawtooth", 0.05),
  puhu: () => ton(300, 700, 0.6, "sine", 0.06),
  nota: (i) => { ton([262, 294, 330, 392, 440, 523, 587][i], [262, 294, 330, 392, 440, 523, 587][i], 0.35, "triangle", 0.12); },
  bas: (i) => { ton(120, 45, 0.18, "sine", 0.3); const f = [262, 330, 392, 523, 440, 392, 330, 294][i % 8]; ton(f, f, 0.2, "square", 0.035); if (i % 2) hisirti(0.05, 7000, 0.08); },
  pervane: () => ton(90, 420, 2.6, "sawtooth", 0.03),
  roket: () => { hisirti(2.4, 900, 0.35); ton(60, 400, 2.4, "sawtooth", 0.03); },
  mancinik: () => ton(120, 700, 0.5, "triangle", 0.12),
  delik: () => ton(220, 32, 3.6, "sine", 0.2),
  lazer: () => ton(1400, 500, 0.6, "sawtooth", 0.03),
  ucus: () => ton(200, 900, 1.6, "sine", 0.08),
  fisek: () => { hisirti(0.35, 2200, 0.18); },
  kop: () => ton(500, 180, 0.09, "sine", 0.06),
  goz: () => ton(500, 160, 0.25, "sine", 0.1),
  final: () => [262, 330, 392, 523, 659, 784].forEach((f, i) => ton(f, f, 0.3, "square", 0.04, i * 0.1)),
  kesif: () => [523, 659, 784].forEach((f, i) => ton(f, f, 0.12, "square", 0.035, i * 0.08)),
};
export function cal(ad, veri) {
  if (!acik || !SESLER[ad]) return;
  const t = performance.now();
  if (t - (sonCalma[ad] || 0) < 70) return;
  sonCalma[ad] = t;
  SESLER[ad](veri);
}

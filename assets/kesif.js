// Keşif defteri ve ses. Bulunanlar bu tarayıcıda saklanır.
import { CANAVAR } from "./canavarlar.js";

const KESIFLER = [
  ...Object.entries(CANAVAR).map(([id, c]) => [id, c.ad, "Topu hızlı fırlat, bir yere çarpsın.", c.bilgi]),
  ["yakala", "Yakaladın", "Topu bir slime'a ya da canavara fırlat.", "Dolu topa tıkla veya fırlat, geri çıkar."],
  ["sivi", "Akışkan slime", "Slime'ın üstüne su dök.", "Islanınca yayılır, damlar, sonra kurur."],
  ["tas", "Taş slime", "Slime'ın üstüne kum dök.", "Su dökersen yumuşar."],
  ["kabuk", "Kabuğundan çıktı", "Taş slime'a tıkla ya da onu yere çarp.", "İçinden taptaze çıktı."],
  ["birles", "Dev slime", "Islak iki slime'ı yan yana getir.", "Tıklarsan yine ikiye ayrılır."],
  ["cicek", "Bahçe", "Tohum ek, sula, bekle.", "Tohum suyu içtikçe uzar."],
  ["yangin", "Yangın", "Bitkiyi ateşe ver.", "Alev bitkiden bitkiye atlar."],
  ["buhar", "Buhar", "Ateşin üstüne su dök.", "İkisi de yok olur."],
  ["zincir", "Zincirleme", "İki bombayı yan yana koy.", "Biri patlayınca öteki beklemez."],
  ["nakavt", "Nakavt", "Adama tıkla. Durma.", "Ayılınca bunu yanına bırakmaz."],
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
  haber.textContent = `Yeni keşif: ${k[1]}. ${k[3]}`;
  haber.classList.add("acik");
  clearTimeout(zaman);
  zaman = setTimeout(() => haber.classList.remove("acik"), 4500);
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
  yakala: () => { ton(1200, 300, 0.25, "square", 0.04); ton(300, 300, 0.06, "square", 0.04, 0.7); ton(300, 300, 0.06, "square", 0.04, 1.4); },
  kabuk: () => hisirti(0.2, 3500, 0.2),
  birles: () => ton(140, 420, 0.35, "sine", 0.12),
  ez: () => { ton(90, 35, 0.3, "sine", 0.25); hisirti(0.25, 400, 0.3); },
  nakavt: () => [500, 420, 340, 200].forEach((f, i) => ton(f, f * 0.9, 0.16, "square", 0.04, i * 0.15)),
  volt: () => ton(1800, 200, 0.18, "sawtooth", 0.05),
  puhu: () => ton(300, 700, 0.6, "sine", 0.06),
  kesif: () => [523, 659, 784].forEach((f, i) => ton(f, f, 0.12, "square", 0.035, i * 0.08)),
};
export function cal(ad, veri) {
  if (!acik || !SESLER[ad]) return;
  const t = performance.now();
  if (t - (sonCalma[ad] || 0) < 70) return;
  sonCalma[ad] = t;
  SESLER[ad](veri);
}

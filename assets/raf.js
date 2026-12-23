// Telefon ekranı: uygulamaların adını ve açıklamasını oyunun kendi <title> ve description etiketlerinden okur.
const renkler = [["#ffcf33", "#1b1f5e"], ["#1b1f5e", "#ffcf33"], ["#ee3f73", "#ffffff"], ["#2c6bed", "#ffcf33"]];

// Kapak görseli olmayan oyun için addan üretilen simetrik desen.
function desen(yol) {
  let h = 2166136261;
  for (const c of yol) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  const rastgele = () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let t = Math.imul(h ^ (h >>> 15), h | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const [zemin, on] = renkler[Math.floor(rastgele() * renkler.length)];
  let d = "";
  for (let y = 0; y < 6; y++)
    for (let x = 0; x < 4; x++)
      if (rastgele() < 0.5) for (const k of new Set([x, 6 - x])) d += `M${k + 4.5} ${y + 2}h1v1h-1z`;
  return `<svg viewBox="0 0 16 10" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true"><path fill="${zemin}" d="M0 0h16v10H0z"/><path fill="${on}" d="${d}"/></svg>`;
}

// Tek dosyalık oyunlar büyük olabilir; yalnızca <head> bölümünü indir.
async function basiniOku(yol) {
  const yanit = await fetch(yol);
  if (!yanit.ok) return "";
  const okuyucu = yanit.body.getReader();
  const cozucu = new TextDecoder();
  let metin = "";
  while (metin.length < 200000 && !/<\/head>|<body/i.test(metin)) {
    const { done, value } = await okuyucu.read();
    if (done) break;
    metin += cozucu.decode(value, { stream: true });
  }
  okuyucu.cancel();
  return metin;
}

const vitrin = document.querySelector(".vitrin");
for (const oge of document.querySelectorAll(".oge")) {
  const yol = oge.dataset.yol, ikon = oge.querySelector(".ikon"), adYeri = oge.querySelector(".ad");
  if (!ikon.firstElementChild) ikon.innerHTML = desen(yol);
  let yazi = null;
  if (oge.dataset.kapak && !vitrin.firstElementChild) { // Kapağı olan ilk uygulama büyük pencerede de durur.
    const a = document.createElement("a"), resim = document.createElement("img");
    a.href = oge.href;
    resim.src = oge.dataset.kapak;
    resim.alt = "";
    yazi = document.createElement("span");
    yazi.textContent = adYeri.textContent;
    a.append(resim, yazi);
    vitrin.append(a);
  }
  basiniOku(yol).then((html) => {
    const belge = new DOMParser().parseFromString(html, "text/html");
    const ad = belge.title.trim(), aciklama = belge.querySelector('meta[name="description" i]')?.content;
    if (ad && !/^(document|untitled)$/i.test(ad)) {
      adYeri.textContent = ad.split(/ [—–|-] /)[0]; // Simge altına kısa ad sığar.
      oge.title = ad;
    }
    if (yazi) yazi.textContent = aciklama || ad || yazi.textContent;
  }).catch(() => {}); // Okunamazsa dosya adı kalır.
}

const saat = document.getElementById("saat");
const saatYaz = () => { saat.textContent = new Date().toLocaleTimeString("tr", { hour: "2-digit", minute: "2-digit" }); };
saatYaz();
setInterval(saatYaz, 5000);

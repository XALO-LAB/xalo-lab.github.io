// Kalıcı sohbet. Mesajlar Firebase Realtime Database'de durur; kütüphane kullanılmaz, yalnızca REST ve olay akışı.
const bolum = document.getElementById("sohbet");
const kok = bolum.dataset.adres.replace(/\/+$/, "") + "/sohbet.json";
const SON = 200; // Sayfada görünen son mesaj sayısı; eskileri de veritabanında kalır.
const sorgu = `${kok}?orderBy=${encodeURIComponent('"$key"')}&limitToLast=${SON}`;
const liste = document.getElementById("mesajlar"), form = document.getElementById("yaz"), durum = document.getElementById("sohbetDurum");
const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* Gizli pencere */ } };

const benim = new Set(oku("xalo.sohbet.benim", []));
let mesajlar = {}, akis = null, yoklama = 0, sonGonderim = 0;
form.ad.value = oku("xalo.sohbet.ad", "");

function gecerli(m) { return m && typeof m.ad === "string" && typeof m.metin === "string"; }
function ciz() {
  const altta = liste.scrollHeight - liste.scrollTop - liste.clientHeight < 60;
  const anahtarlar = Object.keys(mesajlar).filter((k) => gecerli(mesajlar[k])).sort().slice(-SON);
  liste.replaceChildren(...anahtarlar.map((k) => {
    const m = mesajlar[k], li = document.createElement("li"), ust = document.createElement("small"), p = document.createElement("p");
    if (benim.has(k)) li.className = "ben";
    const t = typeof m.zaman === "number" ? new Date(m.zaman).toLocaleString("tr", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "";
    ust.textContent = [m.ad.slice(0, 24), t].filter(Boolean).join(", ");
    p.textContent = m.metin.slice(0, 300);
    li.append(ust, p);
    return li;
  }));
  if (!anahtarlar.length) {
    const li = document.createElement("li");
    li.className = "yok";
    li.textContent = "İlk mesajı sen yaz.";
    liste.append(li);
  }
  if (altta) liste.scrollTop = liste.scrollHeight;
}
// Akış ya bütün listeyi ya da tek bir mesajı gönderir; silinen mesaj null gelir.
function isle(tur, { path, data }) {
  if (path === "/") mesajlar = tur === "put" ? data || {} : { ...mesajlar, ...data };
  else {
    const [k, alan] = path.slice(1).split("/");
    if (alan) mesajlar[k] = { ...mesajlar[k], [alan]: data };
    else if (data === null) delete mesajlar[k];
    else mesajlar[k] = data;
  }
  ciz();
}
async function yokla() {
  try {
    const y = await fetch(sorgu);
    if (!y.ok) throw new Error(y.status);
    mesajlar = (await y.json()) || {};
    ciz();
    if (durum.dataset.hata) { durum.textContent = ""; delete durum.dataset.hata; }
  } catch {
    durum.textContent = "Sohbete ulaşılamıyor. Bağlantı gelince mesajlar burada görünecek.";
    durum.dataset.hata = "1";
  }
}
function ac() {
  if (akis || yoklama) return;
  akis = new EventSource(sorgu);
  let geldi = false;
  for (const tur of ["put", "patch"]) akis.addEventListener(tur, (e) => { geldi = true; isle(tur, JSON.parse(e.data)); });
  const vazgec = () => { // Akış kurulamazsa düzenli aralıkla sorar.
    if (geldi || !akis) return;
    akis.close();
    akis = null;
    yokla();
    yoklama = setInterval(yokla, 10000);
  };
  akis.addEventListener("error", vazgec);
  akis.addEventListener("cancel", vazgec);
}
function kapat() {
  akis?.close();
  akis = null;
  clearInterval(yoklama);
  yoklama = 0;
}
// Yalnızca sohbet görünürken bağlı kalır; ücretsiz bağlantı sayısı sınırlı.
new IntersectionObserver(([g]) => (g.isIntersecting ? ac() : kapat()), { rootMargin: "300px" }).observe(bolum);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const ad = form.ad.value.trim(), metin = form.metin.value.trim(), dugme = form.querySelector("button");
  if (!ad || !metin || dugme.disabled) return;
  if (Date.now() - sonGonderim < 2000) { durum.textContent = "Biraz yavaş, iki saniyede bir mesaj."; return; }
  dugme.disabled = true;
  durum.textContent = "";
  try {
    const y = await fetch(kok, { method: "POST", body: JSON.stringify({ ad, metin, zaman: { ".sv": "timestamp" } }) });
    if (!y.ok) throw new Error(y.status);
    const { name } = await y.json();
    benim.add(name);
    yaz("xalo.sohbet.benim", [...benim].slice(-500));
    yaz("xalo.sohbet.ad", ad);
    sonGonderim = Date.now();
    form.metin.value = "";
    mesajlar[name] ??= { ad, metin, zaman: Date.now() };
    ciz();
    liste.scrollTop = liste.scrollHeight;
  } catch {
    durum.textContent = "Mesaj gönderilemedi, yazdığın duruyor. Bağlantını kontrol edip yeniden gönder.";
  }
  dugme.disabled = false;
  form.metin.focus();
});

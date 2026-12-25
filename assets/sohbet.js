// Kalıcı sohbet. Mesajlar Firebase Realtime Database'de durur; okumak herkese açık, yazmak için Google girişi gerekir.
import { yuz, YUZLER } from "/assets/yuzler.js";
import { hazirla, girisYap, cikisYap, kimlik, uyeOku, uyeYaz, bildirimOku, bildirimYaz, mesajYaz, AD_KALIBI, GUNLUK_FOTO, Red, Dolu } from "/assets/uyelik.js";
import { fotolar, kucult, hatirla, Bozuk } from "/assets/foto.js";

const bolum = document.getElementById("sohbet"), taban = bolum.dataset.adres.replace(/\/+$/, "");
const SON = 200; // Sayfada görünen son mesaj sayısı; eskileri de veritabanında kalır.
const sorgu = `${taban}/sohbet.json?orderBy=${encodeURIComponent('"zaman"')}&limitToLast=${SON}`;
const al = (id) => document.getElementById(id);
const liste = al("mesajlar"), durum = al("sohbetDurum"), kapi = al("kapi"), kayit = al("kayit"), form = al("yaz"), hesap = al("hesap"), bildirim = al("bildirim"), zil = bildirim.querySelector("input");

const foto = fotolar(taban, liste), ek = al("ek"), dosya = al("fotoDosya");

let mesajlar = {}, akis = null, yoklama = 0, sonGonderim = 0, uye = null, ekli = null;

const gecerli = (m) => m && typeof m.ad === "string" && typeof m.metin === "string" && typeof m.zaman === "number";
function ciz() {
  const altta = liste.scrollHeight - liste.scrollTop - liste.clientHeight < 60, ben = kimlik();
  const son = Object.entries(mesajlar).filter(([, m]) => gecerli(m)).sort(([, a], [, b]) => a.zaman - b.zaman).slice(-SON);
  let onceki = null;
  liste.replaceChildren(...son.map(([id, m]) => {
    const li = document.createElement("li"), ad = document.createElement("strong"), t = document.createElement("time"), ust = document.createElement("div"), p = document.createElement("p");
    if (ben && m.uid === ben) li.className = "ben";
    if (onceki && onceki.uid === m.uid && onceki.ad === m.ad && onceki.yuz === m.yuz && m.zaman - onceki.zaman < 300000) li.classList.add("ayni"); // Art arda yazılanlar tek başlık altında durur.
    onceki = m;
    ad.textContent = m.ad.slice(0, 16);
    t.textContent = new Date(m.zaman).toLocaleString("tr", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
    ust.append(ad, " ", t);
    p.textContent = m.metin.slice(0, 300);
    const resim = m.foto && foto.kutu(id, m.foto, ad.textContent);
    if (resim) {
      p.className = "resimli";
      p.prepend(resim);
    }
    li.append(yuz(m.yuz), ust, p);
    return li;
  }));
  foto.ayikla(new Set(son.map(([id]) => id)));
  if (!son.length) {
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
new IntersectionObserver(([g]) => {
  if (!g.isIntersecting) return kapat();
  ac();
  hazirla(bolum.dataset.anahtar, taban, girisDegisti).then(() => { al("google").disabled = false; }, () => { durum.textContent = "Giriş bölümü yüklenemedi. Sayfayı yenile."; });
}, { rootMargin: "300px" }).observe(bolum);

// ---- Giriş ve kayıt ----
const goster = (el) => { for (const b of [kapi, kayit, form]) b.hidden = b !== el; hesap.hidden = bildirim.hidden = el === kapi; };
async function girisDegisti(k) {
  uye = null;
  durum.textContent = "";
  ciz();
  if (!k) {
    if (kapatIstegi()) durum.textContent = "Giriş yapınca e-posta bildirimlerin kapanacak.";
    return goster(kapi);
  }
  try {
    uye = await uyeOku(taban);
    if (kimlik() !== k.uid) return;
    if (!uye) { zil.checked = true; return kayitAc(); }
    const secim = await bildirimOku(taban).catch(() => false);
    if (kimlik() !== k.uid) return;
    zil.checked = secim !== false;
    hazir();
    if (kapatIstegi()) {
      history.replaceState(null, "", "/#sohbet");
      zil.checked = false;
      zilYaz();
    } else if (secim === null) zilYaz(); // Daha önce seçim yapmamış üyede açık başlar.
  } catch {
    durum.textContent = "Üyeliğin okunamadı. Sayfayı yenile.";
  }
}
// E-postadaki "Bildirimleri kapat" bağlantısı ?bildirim=kapat ile gelir.
const kapatIstegi = () => new URLSearchParams(location.search).get("bildirim") === "kapat";
async function zilYaz() {
  const acik = zil.checked;
  zil.disabled = true;
  try {
    await bildirimYaz(taban, acik);
    durum.textContent = acik ? "E-posta bildirimleri açık. İstemezsen işareti kaldır." : "E-posta bildirimleri kapandı, adresin silindi.";
  } catch {
    zil.checked = !acik;
    durum.textContent = "Bildirim ayarı kaydedilemedi. Yeniden dene.";
  }
  zil.disabled = false;
}
zil.addEventListener("change", () => { if (uye) zilYaz(); }); // Yeni üyenin seçimi Kaydol ile yazılır.
function hazir() {
  al("hesapYuz").replaceChildren(yuz(uye.yuz));
  al("hesapAd").textContent = uye.ad;
  al("degistir").hidden = false;
  goster(form);
}
function kayitAc() {
  al("degistir").hidden = true;
  al("hesapYuz").replaceChildren();
  al("hesapAd").textContent = "";
  al("kayitBaslik").textContent = uye ? "Adını ve yüzünü değiştir" : "Adını ve yüzünü seç";
  kayit.kaydet.textContent = uye ? "Kaydet" : "Kaydol";
  kayit.vazgec.hidden = !uye;
  kayit.ad.value = uye?.ad || "";
  kayit.yuz.value = uye?.yuz || YUZLER[Math.floor(Math.random() * YUZLER.length)].id;
  goster(kayit);
}
al("yuzler").append(...YUZLER.map(({ id, ad }) => {
  const l = document.createElement("label"), r = document.createElement("input");
  Object.assign(r, { type: "radio", name: "yuz", value: id, required: true });
  r.setAttribute("aria-label", ad);
  l.title = ad;
  l.append(r, yuz(id));
  return l;
}));
const GIRIS_HATASI = {
  "auth/popup-closed-by-user": "", "auth/cancelled-popup-request": "",
  "auth/popup-blocked": "Tarayıcı giriş penceresini engelledi. Bu site için açılır pencereye izin ver, yeniden dene.",
  "auth/network-request-failed": "Google'a ulaşılamadı. Bağlantını kontrol et, yeniden dene.",
};
al("google").addEventListener("click", async () => {
  durum.textContent = "";
  try { await girisYap(); } catch (e) { durum.textContent = GIRIS_HATASI[e.code] ?? `Giriş yapılamadı (${e.code || "bilinmeyen hata"}).`; }
});
al("cikis").addEventListener("click", () => cikisYap());
al("degistir").addEventListener("click", () => { durum.textContent = ""; kayitAc(); });
kayit.vazgec.addEventListener("click", () => { durum.textContent = ""; hazir(); });
kayit.addEventListener("submit", async (e) => {
  e.preventDefault();
  const ad = kayit.ad.value.trim();
  if (!AD_KALIBI.test(ad)) { durum.textContent = "Ad 2-16 karakter olmalı. Harf, rakam, tire ve alt çizgi kullan, boşluk bırakma."; return; }
  kayit.kaydet.disabled = true;
  durum.textContent = "";
  try {
    const y = await uyeYaz(taban, uye, ad, kayit.yuz.value);
    if (y) { const yeni = !uye; uye = y; hazir(); form.metin.focus(); if (yeni && zil.checked) await zilYaz(); } else durum.textContent = `${ad} alınmış. Başka bir ad seç.`;
  } catch {
    durum.textContent = "Kaydedilemedi. Bağlantını kontrol edip yeniden dene.";
  }
  kayit.kaydet.disabled = false;
});

// ---- Fotoğraf ekleme: düğmeyle seçilir ya da mesaj kutusuna yapıştırılır ----
function ekle(f) {
  ekli = f;
  ek.hidden = !f;
  form.metin.required = !f;
  if (f) ek.querySelector("img").src = f.veri;
}
async function fotoSec(d) {
  if (!d) return;
  const dugme = al("fotoSec");
  dugme.disabled = true;
  durum.textContent = "Fotoğraf hazırlanıyor.";
  try {
    ekle(await kucult(d));
    durum.textContent = "";
    form.metin.focus();
  } catch (h) {
    durum.textContent = h instanceof Bozuk ? "Bu dosya fotoğraf olarak açılamadı. JPEG ya da PNG seç." : "Fotoğraf hazırlanamadı. Başka bir fotoğraf dene.";
  }
  dugme.disabled = false;
}
al("fotoSec").addEventListener("click", () => dosya.click());
dosya.addEventListener("change", () => { fotoSec(dosya.files[0]); dosya.value = ""; });
form.metin.addEventListener("paste", (e) => {
  const d = [...e.clipboardData.files].find((x) => x.type.startsWith("image/"));
  if (d) { e.preventDefault(); fotoSec(d); }
});
al("ekKaldir").addEventListener("click", () => { ekle(null); form.metin.focus(); });

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const metin = form.metin.value.trim(), dugme = al("gonder"), giden = ekli;
  if ((!metin && !giden) || dugme.disabled || al("fotoSec").disabled) return;
  if (Date.now() - sonGonderim < 2000) { durum.textContent = "Biraz yavaş, iki saniyede bir mesaj."; return; }
  dugme.disabled = al("fotoSec").disabled = al("ekKaldir").disabled = true;
  durum.textContent = giden ? "Fotoğraf gönderiliyor." : "";
  try {
    const id = await mesajYaz(taban, uye, metin, giden);
    if (giden) { hatirla(id, giden.veri); ekle(null); }
    durum.textContent = "";
    sonGonderim = Date.now();
    form.metin.value = "";
    liste.scrollTop = liste.scrollHeight;
    if (!akis) yokla();
  } catch (h) {
    durum.textContent = h instanceof Dolu ? `Günde en fazla ${GUNLUK_FOTO} fotoğraf gönderebilirsin.` : h instanceof Red ? "Mesaj kabul edilmedi, yazdığın duruyor." : "Mesaj gönderilemedi, yazdığın duruyor. Bağlantını kontrol edip yeniden gönder.";
  }
  dugme.disabled = al("fotoSec").disabled = al("ekKaldir").disabled = false;
  form.metin.focus();
});

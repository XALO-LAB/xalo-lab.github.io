// Google ile giriş ve üyelik. Veritabanında seçilen ad ve yüz durur; e-posta yalnızca bildirim açıkken, başkası okuyamadan durur.
const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";
let hazirlik = null, A = null, giris = null;

// Firebase kütüphanesi sohbete yaklaşınca bir kez iner. degisti(kullanici | null) her giriş ve çıkışta çağrılır.
export function hazirla(anahtar, taban, degisti) {
  return (hazirlik ??= (async () => {
    const [app, auth] = await Promise.all([import(`${SDK}firebase-app.js`), import(`${SDK}firebase-auth.js`)]);
    const proje = new URL(taban).hostname.split(".")[0].replace(/-default-rtdb$/, "");
    A = auth;
    giris = auth.getAuth(app.initializeApp({ apiKey: anahtar, authDomain: `${proje}.firebaseapp.com`, projectId: proje }));
    giris.languageCode = "tr";
    auth.onAuthStateChanged(giris, degisti);
  })().catch((e) => { hazirlik = null; throw e; }));
}
export const girisYap = () => A.signInWithPopup(giris, new A.GoogleAuthProvider());
export const cikisYap = () => A.signOut(giris);
export const kimlik = () => giris?.currentUser?.uid;
export const eposta = () => giris?.currentUser?.email; // Yalnızca bildirim açılırsa veritabanına yazılır.
export const jeton = () => giris.currentUser.getIdToken();

export class Red extends Error {} // Kuralların geri çevirdiği istek
export async function istek(taban, yol, veri) {
  const y = await fetch(`${taban}/${yol}.json?auth=${await giris.currentUser.getIdToken()}`, veri ? { method: "PATCH", body: JSON.stringify(veri) } : {});
  if (y.status === 401 || y.status === 403) throw new Red(y.status);
  if (!y.ok) throw new Error(y.status);
  return y.json();
}

export const AD_KALIBI = /^[A-Za-z0-9ÇĞİÖŞÜçğıöşü_-]{2,16}$/;
const anahtarla = (ad) => ad.replaceAll("İ", "i").toLowerCase();
export const uyeOku = (taban) => istek(taban, `uyeler/${kimlik()}`);
// Ad tekildir: üyelik ile adın sahipliği aynı istekte yazılır. Ad başkasınınsa false döner.
export async function uyeYaz(taban, eski, ad, yuz) {
  const uid = kimlik(), anahtar = anahtarla(ad);
  const sahip = await istek(taban, `adlar/${encodeURIComponent(anahtar)}`);
  if (sahip && sahip !== uid) return false;
  const veri = { [`uyeler/${uid}`]: { ad, anahtar, yuz } };
  if (!sahip) veri[`adlar/${anahtar}`] = uid;
  if (eski && eski.anahtar !== anahtar) veri[`adlar/${eski.anahtar}`] = null;
  await istek(taban, "", veri);
  return veri[`uyeler/${uid}`];
}
// Bildirim: açıkken adres durur. Kapatınca adres silinir, yerine kapattığı yazılır ki kendiliğinden yeniden açılmasın.
// Açık: true, üye kapattı: false, hiç seçilmedi: null.
export async function bildirimOku(taban) {
  const [adres, kapali] = await Promise.all([istek(taban, `bildirim/${kimlik()}`), istek(taban, `bildirimKapali/${kimlik()}`)]);
  return adres ? true : kapali ? false : null;
}
export const bildirimYaz = (taban, acik) => istek(taban, "", { [`bildirim/${kimlik()}`]: acik ? eposta() : null, [`bildirimKapali/${kimlik()}`]: acik ? null : true });
export const GUNLUK_FOTO = 30; // _sohbet/kurallar.json ile aynı kalmalı
export class Dolu extends Error {} // Günlük fotoğraf sınırı
// foto: { veri, boy } ya da null. Fotoğraf ayrı durur ki sohbeti açan herkes hepsini indirmesin. Mesajın anahtarını döner.
export async function mesajYaz(taban, uye, metin, foto = null) {
  const uid = kimlik(), zaman = { ".sv": "timestamp" }, id = crypto.randomUUID();
  const veri = { [`sohbet/${id}`]: { uid, ad: uye.ad, yuz: uye.yuz, metin, zaman, ...(foto && { foto: foto.boy }) }, [`son/${uid}`]: zaman };
  if (foto) {
    const k = await istek(taban, `fotoKota/${uid}`), yeni = !k || k.bas < Date.now() - 86400000;
    if (!yeni && k.adet >= GUNLUK_FOTO) throw new Dolu();
    veri[`foto/${id}`] = foto.veri;
    veri[`fotoKota/${uid}`] = { bas: yeni ? zaman : k.bas, adet: yeni ? 1 : k.adet + 1, mesaj: id };
  }
  await istek(taban, "", veri);
  return id;
}

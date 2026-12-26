// XALO LAB e-posta bildirimleri. Google Apps Script'te çalışır (script.google.com), kurulum: README.md
// Beş dakikada bir bakar. Yeni sohbet mesajlarını ve yeni sürüm notlarını bildirimi açık üyelere gönderir.
// Gönenciyiz daveti beklemez: bir üye oda kurunca oyun doPost'u çağırır, e-postalar o anda gider.
const SITE = "https://xalo-lab.github.io";
const DISCORD = "https://discord.gg/dPsWa9eHY"; // Bütün e-postaların altında durur.
const VERI = "https://xalo-lab-default-rtdb.firebaseio.com";
const GONDEREN = "xalo.lab@gmail.com"; // E-postalar yalnızca bu hesaptan gider. Başka hesapta kurulan görev bir şey göndermez.
const ARA = 60 * 60 * 1000; // Aynı türden iki e-posta arasında en az bir saat geçer, aradakiler tek e-postada toplanır.
const GM_OZETI = "465f34025afffc6e34b6eddb3958a55bbfb2ab8764e297ed81e831355d1f171c"; // Salih'in hesabı, davet sınırına takılmaz. Oyundakiyle aynı (hesap.js, gm.js).
const DAVET_HAKKI = 3; // Bir üye günde en çok bu kadar oda için davet gönderir.
const DAVET_PAYI = 40; // Günlük 100 alıcının bu kadarı Salih'in odalarına ve öteki e-postalara kalır.

// Bir kez elle çalıştırılır. Eski mesaj ve notlar gönderilmez.
function kur() {
  if (!gonderen()) throw new Error(`Bu görevi ${GONDEREN} hesabıyla çalıştır.`);
  for (const t of ScriptApp.getProjectTriggers()) ScriptApp.deleteTrigger(t);
  uyeler(); // Veritabanı izni yoksa burada durur.
  PropertiesService.getScriptProperties().setProperties({ sonMesaj: String(Date.now()), notlar: JSON.stringify(notlar().map(anahtar)), mesajPosta: "0", notPosta: "0", giden: "[]" });
  ScriptApp.newTrigger("kontrol").timeBased().everyMinutes(5).create();
}
function durdur() {
  for (const t of ScriptApp.getProjectTriggers()) ScriptApp.deleteTrigger(t);
}
// Örnek e-postaları yalnızca betiğin sahibine gönderir.
function deneme() {
  const ben = Session.getEffectiveUser().getEmail(), simdi = Date.now();
  const m = [{ ad: "Turuncu", yuz: "turuncu", metin: "Slime adamı yuttu!", zaman: simdi - 60000 }, { ad: "Gri", yuz: "gri", metin: "Miyav.", zaman: simdi }];
  gonder("", ben, mesajPostasi(m));
  gonder("", ben, notPostasi(notlar().slice(0, 1)));
  gonder("", ben, davetPostasi("Turuncu", "ABCD2345"));
}

function kontrol() {
  if (!gonderen()) return;
  const kilit = LockService.getScriptLock();
  if (!kilit.tryLock(1000)) return;
  try {
    karsila();
    notKontrol();
    mesajKontrol();
  } finally {
    kilit.releaseLock();
  }
}
// Gönenciyiz oda daveti. Adresi herkes görebilir, bu yüzden isteğin bir üyeden geldiği Google jetonuyla doğrulanır.
// İstek: {jeton, kod}. Yanıt: {giden, toplam} ya da {hata}.
function doPost(e) {
  let yanit;
  try {
    yanit = davet(JSON.parse(e.postData.contents));
  } catch (h) {
    console.error(`Davet gönderilemedi: ${h.message}`);
    yanit = { hata: "gonderilemedi" };
  }
  return ContentService.createTextOutput(JSON.stringify(yanit)).setMimeType(ContentService.MimeType.JSON);
}
function davet({ jeton, kod }) {
  if (!gonderen()) return { hata: "hesap" };
  const kuran = jetonSahibi(jeton);
  if (!kuran || !/^[A-Z2-9]{8}$/.test(kod)) return { hata: "yetki" };
  // Aynı oda için ikinci istek e-posta göndermez. Beş dakikalık görevin kilidi beklenmez.
  const kilit = LockService.getUserLock(), p = PropertiesService.getScriptProperties();
  let liste;
  kilit.waitLock(10000);
  try {
    const eski = JSON.parse(p.getProperty("davetler") || "[]");
    if (eski.includes(kod)) return { hata: "tekrar" };
    liste = Object.entries(uyeler()).filter(([uid]) => uid !== kuran.uid);
    if (!kuran.sinirsiz) {
      const gun = Utilities.formatDate(new Date(), "Europe/Istanbul", "yyyy-MM-dd"), kayit = JSON.parse(p.getProperty("davetSayaci") || "{}");
      const sayac = kayit.gun === gun ? kayit.sayac : {}, n = sayac[kuran.uid] || 0;
      if (n >= DAVET_HAKKI || MailApp.getRemainingDailyQuota() < liste.length + DAVET_PAYI) return { hata: "sinir" };
      p.setProperty("davetSayaci", JSON.stringify({ gun, sayac: { ...sayac, [kuran.uid]: n + 1 } }));
    }
    p.setProperty("davetler", JSON.stringify([...eski, kod].slice(-50)));
  } finally {
    kilit.releaseLock();
  }
  const posta = davetPostasi(kuran.ad, kod);
  const alici = liste.slice(0, MailApp.getRemainingDailyQuota());
  return { giden: alici.filter(([uid, adres]) => gonder(uid, adres, posta)).length, toplam: liste.length };
}
// Jetonun imzasını veritabanı denetler: sahte ya da süresi geçmiş jetonla bu kayıt okunamaz. Üye olmayan ve engellenen gönderemez.
function jetonSahibi(jeton) {
  if (typeof jeton !== "string" || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(jeton) || jeton.length > 4096) return null;
  const d = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(jeton.split(".")[1])).getDataAsString());
  if (d.email_verified !== true || typeof d.email !== "string" || !/^[\w-]{1,128}$/.test(d.sub)) return null;
  const ozet = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, `gonenciyiz-gm:${d.email.toLowerCase()}`, Utilities.Charset.UTF_8);
  const sinirsiz = ozet.map((b) => (b & 255).toString(16).padStart(2, "0")).join("") === GM_OZETI;
  const y = UrlFetchApp.fetch(`${VERI}/uyeler/${d.sub}.json?auth=${jeton}`, { muteHttpExceptions: true });
  const ad = y.getResponseCode() === 200 && JSON.parse(y.getContentText())?.ad;
  return ad && oku(`engelli/${d.sub}`) !== true ? { uid: d.sub, ad, sinirsiz } : null;
}
// Listeye giren herkese bir kez gider. Tek tek kaydedilir, yarıda kalırsa kimse ikinci kez almaz.
function karsila() {
  const p = PropertiesService.getScriptProperties(), alan = JSON.parse(p.getProperty("karsilanan") || "[]");
  const yeni = Object.entries(uyeler()).filter(([, adres]) => !alan.includes(adres));
  if (!yeni.length) return;
  const kisiler = oku("uyeler");
  for (const [uid, adres] of yeni) {
    if (MailApp.getRemainingDailyQuota() < 1) return;
    alan.push(adres);
    p.setProperty("karsilanan", JSON.stringify(alan));
    gonder(uid, adres, karsilamaPostasi(kisiler[uid]?.ad));
  }
}
function notKontrol() {
  const p = PropertiesService.getScriptProperties(), eski = JSON.parse(p.getProperty("notlar")), hepsi = notlar();
  const yeni = hepsi.filter((n) => !eski.includes(anahtar(n)));
  if (!yeni.length || Date.now() - Number(p.getProperty("notPosta")) < ARA) return;
  // Günlük sınır yetmezse kalan üyelere sonraki gün gider; gidenler ikinci kez almaz.
  const giden = JSON.parse(p.getProperty("giden")), liste = Object.entries(uyeler()).filter(([uid]) => !giden.includes(uid)), posta = notPostasi(yeni);
  for (const [uid, adres] of liste) {
    if (MailApp.getRemainingDailyQuota() < 1) return;
    gonder(uid, adres, posta);
    giden.push(uid);
    p.setProperty("giden", JSON.stringify(giden));
  }
  p.setProperties({ notlar: JSON.stringify(hepsi.map(anahtar)), notPosta: String(Date.now()), giden: "[]" });
}
function mesajKontrol() {
  const p = PropertiesService.getScriptProperties(), son = Number(p.getProperty("sonMesaj"));
  if (Date.now() - Number(p.getProperty("mesajPosta")) < ARA) return;
  const yeni = Object.values(getir(`${VERI}/sohbet.json?orderBy=%22zaman%22&startAt=${son + 1}&limitToLast=100`) || {}).sort((a, b) => a.zaman - b.zaman);
  if (!yeni.length) return;
  const alici = Object.entries(uyeler()).map(([uid, adres]) => [uid, adres, yeni.filter((m) => m.uid !== uid)]).filter(([, , m]) => m.length); // Kimseye kendi mesajı gitmez.
  if (MailApp.getRemainingDailyQuota() < alici.length) return; // Sınır dolduysa mesajlar birikir, sınır açılınca tek e-posta olur.
  p.setProperties({ sonMesaj: String(yeni[yeni.length - 1].zaman), mesajPosta: String(alici.length ? Date.now() : 0) });
  for (const [uid, adres, m] of alici) gonder(uid, adres, mesajPostasi(m));
}

const gonderen = () => Session.getEffectiveUser().getEmail() === GONDEREN;
const anahtar = (n) => `${n.uygulama} ${n.surum}`;
const notlar = () => getir(`${SITE}/notlar.json?t=${Date.now()}`);
const oku = (yol) => getir(`${VERI}/${yol}.json`, { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` }) || {};
// Site sahibinin elle eklediği, üye olmayan kişinin anahtarı "elle-" ile başlar. Kişi sonradan üye olursa elle eklenen kaydı sayılmaz.
const elle = (uid) => uid.startsWith("elle-");
function uyeler() {
  const hepsi = Object.entries(oku("bildirim")), uye = hepsi.filter(([uid]) => !elle(uid)).map(([, adres]) => adres);
  return Object.fromEntries(hepsi.filter(([uid, adres]) => !elle(uid) || !uye.includes(adres)));
}
function getir(adres, headers = {}) {
  return JSON.parse(UrlFetchApp.fetch(adres, { headers }).getContentText()); // 200 dışında hata verir, sonraki denemede yeniden bakılır.
}
function gonder(uid, adres, { konu, duz, html }) {
  const [neden, dugme, bag] = elle(uid)
    ? ["Bu adresi listeye XALO LAB'ın sahibi ekledi.", "Listeden çık", `mailto:${GONDEREN}?subject=${encodeURIComponent("Listeden çıkar")}`]
    : ["Bu e-posta, XALO LAB sohbetine üye olduğun için geldi.", "Bildirimleri kapat", `${SITE}/?bildirim=kapat#sohbet`];
  const alt = `${kacir(neden)}<br><a href="${bag}" style="color:${L}">${dugme}</a>`;
  duz += `\n\nDiscord kanalımız: ${DISCORD}`;
  duz += elle(uid) ? `\n\n${neden} Çıkmak için bu e-postayı yanıtla.` : `\n${dugme}: ${bag}`;
  try {
    MailApp.sendEmail({ to: adres, subject: konu, body: duz, htmlBody: html.replace(ALT, () => alt), name: "XALO LAB" });
    return true;
  } catch (e) {
    console.error(`Bir e-posta gönderilemedi: ${e.message}`);
    return false;
  }
}

// ---- Görünüm: e-posta programları için tablo ve satır içi biçim ----
const L = "#1b1f5e", S = "#ffcf33", YAZI = "font-family:Verdana,Geneva,sans-serif;color:" + L;
const ALT = "<!--alt-->"; // Alt yazı alıcıya göre değişir, gonder doldurur.
const YUZLER = ["adam", "turuncu", "gri", "slime", "top", "kardan", "alev", "bomba"];
const kacir = (s) => String(s).replace(/[&<>"']/g, (h) => `&#${h.charCodeAt(0)};`);
const metin = (m) => m.metin || "Fotoğraf gönderdi.";
const saat = (z) => Utilities.formatDate(new Date(z), "Europe/Istanbul", "dd.MM.yyyy HH:mm");
function sablon(resim, alt, ozet, govde, dugme, adres) {
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;padding:0;background:${S}">
<div style="display:none;max-height:0;overflow:hidden">${kacir(ozet)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${S}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;border:4px solid ${L}" bgcolor="#ffffff">
<tr><td style="border-bottom:4px solid ${L};font-size:0;line-height:0"><a href="${SITE}"><img src="${SITE}/${resim.includes("/") ? resim : `assets/posta/${resim}.png`}" width="592" alt="${alt}" style="display:block;width:100%;height:auto;border:0;${YAZI};font-size:28px;line-height:1.4"></a></td></tr>
<tr><td style="padding:28px 24px 8px;${YAZI};font-size:16px;line-height:1.5">${govde}</td></tr>
<tr><td style="padding:12px 24px 32px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="${S}" style="border:4px solid ${L}"><a href="${adres}" style="display:inline-block;padding:12px 24px;${YAZI};font-size:16px;font-weight:bold;text-decoration:none">${dugme}</a></td></tr></table></td></tr>
<tr><td style="border-top:4px solid ${L};padding:20px 24px;${YAZI};font-size:16px;line-height:1.5"><b>Discord kanalımız</b><br><a href="${DISCORD}" style="color:${L};font-weight:bold">Discord'a katıl</a></td></tr>
</table>
<p style="max-width:600px;margin:16px auto 0;${YAZI};font-size:13px;line-height:1.5">${ALT}</p>
</td></tr></table></body></html>`;
}
function karsilamaPostasi(ad) {
  const konu = ad ? `${ad}, XALO LAB'a hoş geldin` : "XALO LAB'a hoş geldin";
  const giris = "XALO LAB, ev yapımı oyunların ve programların durduğu ücretsiz bir site. İndirme ve kurulum yok, bağlantıyı açıp oynuyorsun.";
  const bolum = [
    ["slime", "Açılış sahnesi", "Koltukta sarılmış bir çift, kucaklarında bir kedi var. Üstlerine slime, kum, su, ateş, bomba at, neler olduğunu gör.", "Sahneyi aç", SITE],
    ["bomba", "Gönenciyiz", "Sahilde, köyde ve ormanda geçen 3D oyun. En fazla 8 kişi aynı odada dövüşüyor, mahzene iniyor, futbol oynuyor.", "Oyunu aç", `${SITE}/oyunlar/gonenciyiz/`],
    ["turuncu", "Sohbet", "Sitenin en altında. Google hesabınla girip bir ad ve yüz seçiyorsun, yazdıkların kalıyor.", "Sohbeti aç", `${SITE}/#sohbet`],
  ];
  const son = "Sohbete yazılınca ve yeni sürüm çıkınca bu adrese haber gelir. İkisi için de saatte en fazla bir e-posta gider.";
  const kapak = `<a href="${SITE}/oyunlar/gonenciyiz/"><img src="${SITE}/oyunlar/gonenciyiz/kapak.jpg" width="536" alt="Gönenciyiz" style="display:block;width:100%;height:auto;border:0;margin:0 0 28px"></a>`;
  const satir = bolum.map(([yuz, baslik, metin, dugme, bag]) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 24px"><tr><td width="48" valign="top" style="padding:4px 16px 0 0"><img src="${SITE}/assets/posta/${yuz}.png" width="48" height="48" alt="" style="display:block"></td>
<td style="${YAZI};font-size:16px;line-height:1.5"><b style="font-size:20px;line-height:1.3">${baslik}</b><br>${metin}<br><a href="${bag}" style="color:${L};font-weight:bold">${dugme}</a></td></tr></table>${yuz === "bomba" ? kapak : ""}`).join("");
  return {
    konu,
    duz: `${ad ? `Selam ${ad},` : "Selam,"}\n\n${giris}\n\n${bolum.map(([, baslik, metin, , bag]) => `${baslik}: ${metin}\n${bag}`).join("\n\n")}\n\n${son}`,
    html: sablon("hosgeldin", "Merhaba", giris, `<p style="margin:0 0 12px;font-size:22px;line-height:1.3;font-weight:bold">${ad ? `Selam ${kacir(ad)},` : "Selam,"}</p><p style="margin:0 0 28px">${giris}</p>${satir}<p style="margin:0 0 12px">${son}</p>`, "Siteyi aç", SITE),
  };
}
function davetPostasi(ad, kod) {
  const konu = `Oyun başladı! Gönenciyiz oda kodu: ${kod}`, adres = `${SITE}/oyunlar/gonenciyiz/#oda=${kod}`;
  const giris = `${ad} Gönenciyiz'de oda kurdu, seni bekliyor.`, son = "Düğme odayı açar. Kodla girmek istersen oyunda \"Kodla katıl\" seç. Odada en fazla 8 kişi olur, herkes çıkınca oda kapanır.";
  return {
    konu,
    duz: `${giris}\n\nOda kodu: ${kod}\nOdaya katıl: ${adres}\n\n${son}`,
    html: sablon("oyunlar/gonenciyiz/kapak.jpg", "Gönenciyiz", `Oda kodu: ${kod}`, `<p style="margin:0 0 8px;font-size:22px;line-height:1.3;font-weight:bold">Oyun başladı!</p><p style="margin:0 0 20px">${kacir(giris)}</p>
<p style="margin:0 0 4px;font-size:13px">Oda kodu</p><p style="margin:0 0 20px"><span style="display:inline-block;background:${S};border:4px solid ${L};padding:8px 16px;font-size:28px;line-height:1.3;font-weight:bold;letter-spacing:3px">${kod}</span></p><p style="margin:0 0 8px">${son}</p>`, "Odaya katıl", adres),
  };
}
function mesajPostasi(m) {
  const son = m.slice(-10), fazla = m.length - son.length, tek = m.length === 1;
  const konu = tek ? `${m[0].ad} sohbete yazdı` : `Sohbette ${m.length} yeni mesaj var`;
  const satir = son.map((x) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px"><tr><td width="48" valign="bottom" style="padding-right:14px"><img src="${SITE}/assets/posta/${YUZLER.includes(x.yuz) ? x.yuz : "slime"}.png" width="48" height="48" alt="" style="display:block"></td>
<td style="${YAZI};font-size:16px;line-height:1.5"><b>${kacir(x.ad)}</b> <span style="font-size:13px">${saat(x.zaman)}</span><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border:4px solid ${L};padding:8px 14px;${YAZI};font-size:16px;line-height:1.5;word-break:break-word">${kacir(metin(x))}${x.foto && x.metin ? "<br><i>Fotoğraf ekledi.</i>" : ""}</td></tr></table></td></tr></table>`).join("");
  return {
    konu,
    duz: `${konu}\n\n${son.map((x) => `${x.ad} (${saat(x.zaman)}): ${metin(x)}`).join("\n")}\n\nSohbet: ${SITE}/#sohbet`,
    html: sablon("mesaj", "Yeni mesaj var", metin(son[son.length - 1]), `${fazla ? `<p style="margin:0 0 20px">Son ${son.length} mesaj burada, ${fazla} mesaj daha sohbette.</p>` : ""}${satir}`, "Sohbeti aç", `${SITE}/#sohbet`),
  };
}
function notPostasi(n) {
  const ad = (x) => `${x.ad} ${x.surum}`, konu = n.length === 1 ? `${ad(n[0])} yayında` : `${n.length} güncelleme yayında`;
  const govde = n.map((x) => `<p style="margin:0 0 8px;font-size:22px;line-height:1.3;font-weight:bold">${kacir(x.ad)} <span style="background:${S};padding:0 8px">v${kacir(x.surum)}</span></p><ul style="margin:0 0 24px;padding-left:22px">${x.notlar.map((y) => `<li style="margin:0 0 8px">${kacir(y)}</li>`).join("")}</ul>`).join("");
  return {
    konu,
    duz: `${n.map((x) => `${ad(x)}\n${x.notlar.map((y) => `- ${y}`).join("\n")}`).join("\n\n")}\n\nSite: ${SITE}`,
    html: sablon("guncelleme", "Güncelleme geldi", n[0].notlar[0], govde, "Siteyi aç", SITE),
  };
}

// Sohbet fotoğrafları: gönderirken küçültür, listede yaklaşınca indirir, dokununca büyütür.
// Fotoğraf veritabanında foto/<mesaj> altında JPEG olarak durur; mesajın kendisi yalnızca boyutunu taşır ("1280x960").
const EN_BUYUK = 1280, SINIR = 200000; // Uzun kenar (piksel) ve metne çevrilmiş boy. SINIR _sohbet/kurallar.json ile aynı kalmalı.
const JPEG = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/, BOY = /^([1-9]\d{0,3})x([1-9]\d{0,3})$/;

export class Bozuk extends Error {} // Fotoğraf olarak açılamayan dosya

// Yeniden çizildiği için konum ve kamera bilgisi fotoğrafla gitmez.
export async function kucult(dosya) {
  const adres = URL.createObjectURL(dosya), r = new Image();
  try {
    r.src = adres;
    await r.decode().catch(() => { throw new Bozuk(); });
    let { naturalWidth: g, naturalHeight: y } = r;
    if (!g || !y) throw new Bozuk();
    const t = document.createElement("canvas"), c = t.getContext("2d");
    for (let oran = Math.min(1, EN_BUYUK / Math.max(g, y)), kalite = 0.82; ; kalite > 0.6 ? kalite -= 0.1 : oran *= 0.8) {
      t.width = Math.max(1, Math.round(g * oran));
      t.height = Math.max(1, Math.round(y * oran));
      c.fillStyle = "#fff"; // JPEG saydamlık tutmaz
      c.fillRect(0, 0, t.width, t.height);
      c.drawImage(r, 0, 0, t.width, t.height);
      const veri = t.toDataURL("image/jpeg", kalite);
      if (veri.length <= SINIR) return { veri, boy: `${t.width}x${t.height}` };
    }
  } finally {
    URL.revokeObjectURL(adres);
  }
}

const inen = new Map(); // mesaj → fotoğraf; liste her çizildiğinde yeniden inmesin
export const hatirla = (id, veri) => inen.set(id, veri);
const buyuk = document.getElementById("buyuk"), buyukResim = buyuk.querySelector("img");
buyuk.addEventListener("click", () => buyuk.close());

export function fotolar(taban, liste) {
  const kutular = new Map();
  const gozcu = new IntersectionObserver((g) => { for (const { isIntersecting, target } of g) if (isIntersecting) { gozcu.unobserve(target); indir(target); } }, { root: liste, rootMargin: "400px" });
  async function indir(kutu) {
    const { id } = kutu.dataset, resim = kutu.querySelector("img"), yazi = kutu.querySelector("span");
    yazi.textContent = "Yükleniyor";
    try {
      if (!inen.has(id)) {
        const y = await fetch(`${taban}/foto/${encodeURIComponent(id)}.json`);
        if (!y.ok) throw new Error(y.status);
        inen.set(id, await y.json());
      }
      const veri = inen.get(id);
      if (typeof veri !== "string" || !JPEG.test(veri)) { yazi.textContent = "Fotoğraf silinmiş"; kutu.disabled = true; return; }
      resim.src = veri;
      resim.hidden = false;
      yazi.textContent = "";
    } catch {
      yazi.textContent = "Açılmadı. Yeniden denemek için dokun.";
    }
  }
  return {
    // Mesajın fotoğraf düğmesi. Aynı mesaj için hep aynı öğe döner ki liste yenilenince resim yanıp sönmesin.
    kutu(id, boy, ad) {
      const b = BOY.exec(boy);
      if (!b) return null;
      if (kutular.has(id)) return kutular.get(id);
      const kutu = document.createElement("button"), resim = new Image(), yazi = document.createElement("span"), [g, y] = [+b[1], +b[2]];
      Object.assign(kutu, { type: "button", className: "foto" });
      kutu.dataset.id = id;
      kutu.style.width = `${Math.round(g * Math.min(1, 320 / g, 320 / y))}px`;
      kutu.style.aspectRatio = `${g}/${y}`;
      kutu.setAttribute("aria-label", `${ad} adlı üyenin fotoğrafını büyüt`);
      resim.alt = "";
      resim.hidden = true;
      kutu.append(resim, yazi);
      kutu.addEventListener("click", () => {
        if (resim.hidden) return indir(kutu);
        buyukResim.src = resim.src;
        buyukResim.alt = `${ad} adlı üyenin fotoğrafı`;
        buyuk.showModal();
      });
      kutular.set(id, kutu);
      gozcu.observe(kutu);
      return kutu;
    },
    // Listeden düşen mesajların fotoğrafı bellekte kalmaz.
    ayikla(kalan) {
      for (const [id, kutu] of kutular) if (!kalan.has(id)) { gozcu.unobserve(kutu); kutular.delete(id); inen.delete(id); }
    },
  };
}

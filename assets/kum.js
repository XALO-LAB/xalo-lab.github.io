// Açılıştaki kum tezgahı: harfler katı, üzerlerine dökülen kum birikir.
(() => {
  const HARF = {
    X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
    " ": ["000", "000", "000", "000", "000", "000", "000"],
  };
  const DUVAR = 1;
  const RENK = ["#ffcf33", "#1b1f5e", "#ffffff", "#ee3f73", "#2c6bed"].map((r) => {
    const n = parseInt(r.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  });
  const tuval = document.getElementById("kum");
  const cizim = tuval.getContext("2d");
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)");
  let W, H, izgara, resim, dongu = 0, renk = 2, imlec = null, yagmur = 0;

  function kur() {
    const kutu = tuval.getBoundingClientRect();
    const satirlar = kutu.width < 700 ? ["XALO", "LAB"] : ["XALO LAB"];
    const birim = 4; // Bir harf pikseli kaç kum tanesi genişliğinde.
    const genislik = (s) => [...s].reduce((t, c) => t + HARF[c][0].length + 1, -1) * birim;
    const enGenis = Math.max(...satirlar.map(genislik));
    W = tuval.width = Math.round(enGenis / 0.86);
    H = tuval.height = Math.max(1, Math.round((W * kutu.height) / kutu.width));
    izgara = new Uint8Array(W * H);
    resim = cizim.createImageData(W, H);
    const bosluk = birim * 2;
    const yer = H * 0.72 - bosluk * (satirlar.length - 1);
    const boy = Math.max(3, Math.min(Math.round(birim * 1.5), Math.floor(yer / (7 * satirlar.length))));
    let y0 = Math.round((H - boy * 7 * satirlar.length - bosluk * (satirlar.length - 1)) * 0.6);
    for (const satir of satirlar) {
      let x0 = Math.round((W - enGenis) / 2);
      for (const c of satir) {
        HARF[c].forEach((sira, r) => [...sira].forEach((v, k) => {
          if (v === "1") for (let y = 0; y < boy; y++) for (let x = 0; x < birim; x++)
            izgara[(y0 + r * boy + y) * W + x0 + k * birim + x] = DUVAR;
        }));
        x0 += (HARF[c][0].length + 1) * birim;
      }
      y0 += boy * 7 + bosluk;
    }
  }

  function koy(x, y, r) {
    if (x >= 0 && x < W && y >= 0 && y < H && !izgara[y * W + x]) izgara[y * W + x] = r;
  }
  function serp() {
    if (imlec) for (let i = 0; i < 7; i++)
      koy(Math.round(imlec.x + (Math.random() - 0.5) * 7), Math.round(imlec.y + (Math.random() - 0.5) * 5), renk);
    if (yagmur > 0) {
      yagmur--;
      for (let i = 0; i < W / 26; i++) koy(Math.floor(Math.random() * W), 0, 2 + Math.floor(Math.random() * 3));
    }
  }
  function adim() {
    let oynadi = false;
    for (let y = H - 2; y >= 0; y--) {
      const soldan = Math.random() < 0.5;
      for (let i = 0; i < W; i++) {
        const x = soldan ? i : W - 1 - i, n = y * W + x, t = izgara[n];
        if (t <= DUVAR) continue;
        const a = n + W, yon = Math.random() < 0.5 ? -1 : 1;
        let hedef = -1;
        if (!izgara[a]) hedef = a;
        else for (const d of [yon, -yon])
          if (x + d >= 0 && x + d < W && !izgara[a + d] && !izgara[n + d]) { hedef = a + d; break; }
        if (hedef >= 0) { izgara[hedef] = t; izgara[n] = 0; oynadi = true; }
      }
    }
    return oynadi;
  }
  function boya() {
    const p = resim.data;
    for (let i = 0; i < izgara.length; i++) {
      const c = RENK[izgara[i]];
      p[i * 4] = c[0]; p[i * 4 + 1] = c[1]; p[i * 4 + 2] = c[2]; p[i * 4 + 3] = 255;
    }
    cizim.putImageData(resim, 0, 0);
  }

  let son = 0;
  function kare(t) {
    dongu = requestAnimationFrame(kare);
    if (t - son < 15) return; // Yüksek yenilemeli ekranlarda da aynı hız.
    son = t;
    serp();
    const oynadi = adim();
    boya();
    if (!oynadi && !imlec && !yagmur) { cancelAnimationFrame(dongu); dongu = 0; }
  }
  const baslat = () => { if (!dongu) dongu = requestAnimationFrame(kare); };
  function yagdir(sure) {
    yagmur = sure;
    if (!azHareket.matches) return baslat();
    while (yagmur) { serp(); adim(); }
    while (adim());
    boya();
  }

  const konum = (e) => {
    const k = tuval.getBoundingClientRect();
    return { x: ((e.clientX - k.left) / k.width) * W, y: ((e.clientY - k.top) / k.height) * H };
  };
  tuval.addEventListener("pointerdown", (e) => {
    renk = renk === 4 ? 2 : renk + 1;
    imlec = konum(e);
    tuval.setPointerCapture(e.pointerId);
    baslat();
  });
  tuval.addEventListener("pointermove", (e) => { if (imlec) imlec = konum(e); });
  for (const o of ["pointerup", "pointercancel"]) tuval.addEventListener(o, () => { imlec = null; });
  document.getElementById("dok").addEventListener("click", () => yagdir(90));
  document.getElementById("temizle").addEventListener("click", () => {
    yagmur = 0;
    izgara.forEach((v, i) => { if (v > DUVAR) izgara[i] = 0; });
    boya();
  });

  let eskiGenislik = innerWidth;
  addEventListener("resize", () => { // Mobilde adres çubuğu gizlenince sıfırlama.
    if (innerWidth === eskiGenislik) return;
    eskiGenislik = innerWidth;
    kur();
    boya();
  });
  kur();
  boya();
  yagdir(110);
})();

const yol = new URLSearchParams(location.search).get("ac") || "";
const baslik = document.getElementById("baslik");
const tam = document.getElementById("tam");

function hata() {
  document.querySelector("iframe")?.remove();
  document.getElementById("hata").hidden = false;
  tam.hidden = true;
}

// Yalnızca bu sitenin oyun ve program klasörleri açılabilir.
const adres = new URL(yol.split("/").map(encodeURIComponent).join("/"), location.origin);
if (adres.origin !== location.origin || !/^\/(oyunlar|programlar)\/.+\.html$/.test(adres.pathname)) {
  hata();
} else {
  fetch(adres, { method: "HEAD" }).then((y) => { if (y.status === 404) hata(); }).catch(() => {});
  const cerceve = document.createElement("iframe");
  cerceve.title = "Oyun";
  cerceve.allow = "autoplay; fullscreen; gamepad; accelerometer; gyroscope; clipboard-write; microphone; camera";
  cerceve.addEventListener("load", () => {
    const dosyaAdi = yol.replace(/\/index\.html$|\.html$/, "").split("/").pop().replace(/[-_]/g, " ");
    const ad = cerceve.contentDocument?.title || dosyaAdi;
    baslik.textContent = cerceve.title = ad;
    document.title = ad + " – XALO LAB";
    cerceve.contentWindow.focus(); // Klavye doğrudan oyuna gitsin.
  });
  cerceve.src = adres.href;
  document.body.append(cerceve);

  if (!cerceve.requestFullscreen) tam.hidden = true; // iPhone desteklemiyor.
  tam.addEventListener("click", async () => {
    await cerceve.requestFullscreen();
    cerceve.contentWindow.focus();
  });
}

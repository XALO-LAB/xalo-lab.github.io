// Sohbette seçilen 12x12 piksel yüzler. Her harf bir renk, nokta boş.
const RENK = { K: "#1b1f5e", W: "#ffffff", S: "#f7cba4", Y: "#dfa224", y: "#b5780f", M: "#1e90ff", N: "#17171d", D: "#9a5a2c", O: "#ff8c1f", o: "#d9560a", P: "#ff9ec4", G: "#a3a9bd", g: "#6f768e", L: "#3fcf6e", l: "#1f8f4a", R: "#e8352e", B: "#c4e6ff", H: "#ff7a1a", A: "#ffe08a" };
const YUZ = {
  adam: ["Adam", "...KKKKKK...|..KNNDDNNK..|..KNNDDNNK..|.KKKKKKKKKK.|..KYSSSSYK..|.KSWMSSWMSK.|.KSSSSSSSSK.|..KYSSSSYK..|..KYyyyyYK..|..KYYWWYYK..|...KYYYYK...|....KKKK...."],
  turuncu: ["Turuncu kedi", "KK........KK|KOK......KOK|KOPK....KPOK|KOOOKKKKOOOK|KOOOooooOOOK|KOOOOooOOOOK|KOKKOOOOKKOK|KOKKOOOOKKOK|KOOOOPPOOOOK|KOWWWKKWWWOK|.KOWWWWWWOK.|..KKKKKKKK.."],
  gri: ["Gri kedi", "KK........KK|KGK......KGK|KGPK....KPGK|KGGGKKKKGGGK|KGGGggggGGGK|KGGGGggGGGGK|KGKKGGGGKKGK|KGKKGGGGKKGK|KGGGGPPGGGGK|KGWWWKKWWWGK|.KGWWWWWWGK.|..KKKKKKKK.."],
  slime: ["Slime", "............|............|....KKKK....|..KKLLLLKK..|.KLWWLLLLLK.|.KLWLLLLLLK.|KLLLKLLKLLLK|KLLLKLLKLLLK|KLLLLLLLLLLK|KLLLLKKLLLlK|KlLLLLLLLllK|.KKKKKKKKKK."],
  top: ["Top", "....KKKK....|..KKRRRRKK..|.KRRWRRRRRK.|.KRWRRRRRRK.|KRRRRKKRRRRK|KRRRKWWKRRRK|KKKKKWWKKKKK|KWWWWKKWWWWK|.KWWWWWWWWK.|.KWWWWWWWWK.|..KKWWWWKK..|....KKKK...."],
  kardan: ["Kardan adam", "...KKKKKK...|...KNNNNK...|...KRRRRK...|.KKKKKKKKKK.|..KWWWWWWK..|.KWKWWWWKWK.|.KWWWWWWWWK.|.KWWWHHHHWK.|.KWKWWWWKWK.|.KBWKKKKWBK.|..KBBWWBBK..|...KKKKKK..."],
  alev: ["Alev", ".....K......|....KRK..K..|....KRRKKRK.|...KRRRKRRK.|..KRRHRRRRK.|.KRRHHHRRRK.|.KRHHHHHHRRK|KRHKHHKHHRRK|KRHKHAKHHHRK|KRHHAAAAHHRK|.KRHAAAAHRK.|..KKKKKKKK.."],
  bomba: ["Bomba", "........AH..|.......KKAH.|......K.....|....KKKK....|..KKNNNNKK..|.KNWWNNNNNK.|.KNWNNNNNNK.|KNNNWNNWNNNK|KNNNWNNWNNNK|KNNNNNNNNNNK|.KKNNWWNNKK.|...KKKKKK..."],
};
export const YUZLER = Object.entries(YUZ).map(([id, [ad]]) => ({ id, ad }));
export function yuz(id) {
  const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), yol = {};
  (YUZ[id] || YUZ.slime)[1].split("|").forEach((r, y) => [...r].forEach((h, x) => { if (RENK[h]) (yol[h] ??= []).push(`M${x} ${y}h1v1h-1z`); }));
  s.setAttribute("viewBox", "0 0 12 12");
  s.setAttribute("shape-rendering", "crispEdges");
  s.setAttribute("aria-hidden", "true");
  s.classList.add("yuz");
  for (const h in yol) { const p = document.createElementNS(NS, "path"); p.setAttribute("fill", RENK[h]); p.setAttribute("d", yol[h].join("")); s.append(p); }
  return s;
}

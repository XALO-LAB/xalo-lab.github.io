// GM hesabını tanır. Tarayıcı, Google girişinin Firebase'den aldığı imzalı jetonu yollar; imza Google'ın
// herkese açık anahtarlarıyla doğrulanır. E-posta depoda açık yazmaz, özeti karşılaştırılır (hesap.js → GM_OZETI).
import { createHash, createPublicKey, verify } from 'node:crypto';

const GM_OZETI = '465f34025afffc6e34b6eddb3958a55bbfb2ab8764e297ed81e831355d1f171c';
const PROJE = 'xalo-lab';
const ANAHTARLAR = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

let bellek = null, omur = 0;
async function googleAnahtarlari() {
  if (Date.now() > omur) {
    const y = await fetch(ANAHTARLAR, { signal: AbortSignal.timeout(8000) });
    if (!y.ok) throw new Error('Google anahtarları alınamadı: ' + y.status);
    bellek = (await y.json()).keys;
    omur = Date.now() + 3600_000;
  }
  return bellek;
}

export const ozet = (eposta) => createHash('sha256').update('gonenciyiz-gm:' + eposta.toLowerCase()).digest('hex');

export async function gmMi(jeton, { anahtarlar = googleAnahtarlari, gmOzeti = GM_OZETI, now = Date.now() } = {}) {
  if (typeof jeton !== 'string' || jeton.length > 4096) return false;
  const [b, g, imza] = jeton.split('.');
  let baslik, d;
  try { [baslik, d] = [b, g].map((p) => JSON.parse(Buffer.from(p, 'base64url'))); } catch { return false; }
  if (baslik?.alg !== 'RS256' || !imza) return false;
  if (d?.aud !== PROJE || d.iss !== 'https://securetoken.google.com/' + PROJE || !(d.exp * 1000 > now)) return false;
  if (d.email_verified !== true || typeof d.email !== 'string' || ozet(d.email) !== gmOzeti) return false;
  const jwk = (await anahtarlar()).find((k) => k.kid === baslik.kid);
  return !!jwk && verify('RSA-SHA256', Buffer.from(b + '.' + g), createPublicKey({ key: jwk, format: 'jwk' }), Buffer.from(imza, 'base64url'));
}

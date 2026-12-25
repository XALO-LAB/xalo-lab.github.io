#!/usr/bin/env node
// Tek dosyalık çevrimdışı bir sürümü parçalarına ayırır; kaynağa ve siteye dokunmaz:
//   node _gonenciyiz/ayikla.mjs <gonenciyiz-offline-vNN.html> <boş klasör>
// Oyun başka yerde değiştirildiyse farkı kaynağa işlemek için kullanılır (README.md).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';

const dur = (m) => { console.error('DURDU: ' + m); process.exit(1); };
const [, , kaynak, hedef] = process.argv;
if (!kaynak || !hedef) dur('Kullanım: node _gonenciyiz/ayikla.mjs <dosya.html> <boş klasör>');
if (existsSync(hedef) && readdirSync(hedef).length) dur(hedef + ' boş değil.');

const yaz = (yol, veri) => { const tam = join(hedef, yol); mkdirSync(dirname(tam), { recursive: true }); writeFileSync(tam, veri); };
let modul = 0, varlik = 0;
const govde = readFileSync(kaynak, 'utf8').replace(/<script type="text\/plain" data-(file|asset)="([^"]+)"[^>]*>([\s\S]*?)<\/script>\n?/g, (_, tur, ad, icerik) => {
  if (!/^[\w.\-/ ]+$/.test(ad) || posix.normalize(ad) !== ad || ad.startsWith('/') || ad.startsWith('..')) dur('Beklenmeyen dosya adı: ' + ad);
  if (tur === 'file') { modul++; yaz('js/' + ad, icerik); } else { varlik++; yaz('assets/' + ad, Buffer.from(icerik.trim(), 'base64')); }
  return '';
});
if (!modul) dur('Dosyada gömülü oyun kodu yok. Çevrimdışı sürümü ver.');
yaz('index.html', govde);
console.log(`${/<title>(.*?)<\/title>/.exec(govde)?.[1]}: ${modul} modül, ${varlik} varlık → ${hedef}`);

// Optional script for the workspace owner to overwrite local architectural placeholder
// JPEGs in public/assets/properties/ with live downloaded Unsplash real-estate photographs
// when running in an internet-connected terminal: node scripts/fetch-real-photos.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const propsBase = path.join(root, 'public', 'assets', 'properties');
const galleryDir = path.join(propsBase, 'gallery');
fs.mkdirSync(galleryDir, { recursive: true });

const DESTINATION_SLOTS = [
  { folder: 'korasavada', types: ['house', 'plot', 'apartment', 'land'] },
  { folder: 'vijayawada', types: ['villa', 'apartment', 'apartment', 'commercial'] },
  { folder: 'visakhapatnam', types: ['penthouse', 'apartment', 'apartment', 'house'] },
  { folder: 'guntur', types: ['house', 'apartment', 'commercial', 'apartment'] },
  { folder: 'tirupati', types: ['villa', 'hotel', 'apartment', 'farmhouse'] },
  { folder: 'nellore', types: ['house', 'apartment', 'plot', 'apartment'] },
  { folder: 'kurnool', types: ['plot', 'house', 'commercial', 'apartment'] },
  { folder: 'rajahmundry', types: ['farmhouse', 'apartment', 'land', 'apartment'] },
  { folder: 'kakinada', types: ['villa', 'commercial', 'apartment', 'apartment'] },
  { folder: 'amaravati', types: ['plot', 'apartment', 'house', 'apartment'] },
  { folder: 'anantapur', types: ['apartment', 'land', 'apartment', 'house'] },
  { folder: 'hyderabad', types: ['villa', 'penthouse', 'apartment', 'apartment'] },
  { folder: 'warangal', types: ['house', 'apartment', 'plot', 'commercial'] },
  { folder: 'karimnagar', types: ['house', 'apartment', 'farmhouse', 'apartment'] },
  { folder: 'nizamabad', types: ['commercial', 'house', 'apartment', 'apartment'] },
  { folder: 'khammam', types: ['house', 'plot', 'apartment', 'apartment'] },
  { folder: 'nalgonda', types: ['house', 'land', 'plot', 'commercial'] },
  { folder: 'mahbubnagar', types: ['plot', 'house', 'apartment', 'apartment'] },
  { folder: 'siddipet', types: ['villa', 'house', 'land', 'apartment'] },
  { folder: 'bengaluru', types: ['villa', 'apartment', 'hotel', 'apartment'] },
  { folder: 'chennai', types: ['house', 'apartment', 'villa', 'apartment'] }
];

const QUERY_MAP = {
  villa: ['luxury modern villa house exterior', 'contemporary mansion architecture garden'],
  house: ['modern family house exterior', 'two story modern home exterior'],
  apartment: ['modern apartment building exterior', 'residential condominium architecture'],
  penthouse: ['luxury penthouse terrace skyline', 'modern highrise apartment exterior'],
  farmhouse: ['modern country farmhouse garden', 'courtyard bungalow trees garden'],
  plot: ['empty green residential land field', 'green meadow countryside parcel'],
  land: ['green agricultural farmland field', 'fertile countryside farm landscape'],
  commercial: ['modern commercial glass office building', 'modern retail business building'],
  hotel: ['luxury boutique hotel resort exterior', 'modern resort swimming pool hotel']
};

const pools = {};
const used = new Set();

async function fetchPool(cat) {
  if (pools[cat]) return pools[cat];
  pools[cat] = [];
  for (const q of QUERY_MAP[cat]) {
    const res = await fetch(`https://unsplash.com/napi/search/photos?query=${encodeURIComponent(q)}&per_page=25&orientation=landscape`);
    if (!res.ok) continue;
    const data = await res.json();
    for (const r of (data.results || [])) {
      if (r?.urls?.raw && !r.premium && !r.plus) {
        pools[cat].push(`${r.urls.raw.split('?')[0]}?auto=format&fit=crop&w=1000&q=80`);
      }
    }
  }
  return pools[cat];
}

let count = 0;
for (const dest of DESTINATION_SLOTS) {
  const dir = path.join(propsBase, dest.folder);
  fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < 4; i++) {
    const urls = await fetchPool(dest.types[i]);
    const pickUrl = urls.find(u => !used.has(u));
    if (!pickUrl) continue;
    used.add(pickUrl);
    const imgRes = await fetch(pickUrl);
    if (!imgRes.ok) continue;
    const buf = Buffer.from(await imgRes.arrayBuffer());
    if (buf.length > 10000) {
      fs.writeFileSync(path.join(dir, `property-${i + 1}.jpg`), buf);
      count++;
    }
  }
}
console.log(`Updated ${count}/84 property images from Unsplash.`);

// Downloads 102 unique real-estate photographs (1200px+ JPG) into:
//   public/assets/real-properties/<21 destinations>/property-1..4.jpg
//   public/assets/real-properties/gallery/*.jpg
//   public/assets/real-properties/hero-showcase.jpg & fallback.jpg
//
// Run from project root:
//   node scripts/download-real-properties.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const baseDir = path.join(root, 'public', 'assets', 'real-properties');
const galleryDir = path.join(baseDir, 'gallery');
fs.mkdirSync(galleryDir, { recursive: true });

// Direct Unsplash high-res photo IDs (1200x800 landscape JPG) organized by category
const CURATED_UNSPLASH = {
  villa: [
    '1600596542815-ffad4c1539a9', '1600585154340-be6161a56a0c', '1613490493576-7fde63acd811',
    '1600607687939-ce8a6c25118c', '1613977257363-707ba9348227', '1512917774080-9991f1c4c750',
    '1600566753376-12c8ab7fb75b', '1564013799919-ab600027ffc6', '1576013551627-0cc20b96c2a7',
    '1600566753190-17f0baa2a6c3', '1558036117-15d82a90b9b1'
  ],
  house: [
    '1580587771525-78b9dba3b914', '1570129477492-45c003edd2be', '1600585154526-990dced4db0d',
    '1560185008-b033106af5c3', '1600210491892-03d54c0aaf87', '1449844908441-8829872d2607',
    '1558618666-fcd25c85cd64', '1568605114967-8130f3a36994', '1572120360610-d971b9d7767c',
    '1583608205776-bfd35f0d9f83', '1598228723793-52759bba239c', '1605276374104-dee2a0ed3cd6'
  ],
  apartment: [
    '1545324418-cc1a3fa10c00', '1502672260266-1c1ef2d93688', '1560448204-e02f11c3d0e2',
    '1522708323590-d24dbb6b0267', '1493809842364-78817add7ffb', '1560185007-cde436f6a4d0',
    '1536376072261-38c75010e6c9', '1515263487990-61b07816b324', '1460317442991-0ec209397118',
    '1574362848149-11496d93a7c7', '1567496898669-ee935f5f647a', '1560448075-bb485b067938',
    '1502672023488-70e25813eb80', '1512915922686-57c11dde9b6b', '1560184897-ae75f418493e',
    '1580041065738-e72023775cdc'
  ],
  penthouse: [
    '1600607687920-4e2a09cf159d', '1600210492486-724fe5c67fb0', '1618221195710-dd6b41faaea6'
  ],
  farmhouse: [
    '1518780664697-55e3ad937233', '1513694203232-719a280e022f', '1510798831971-661eb04b3739'
  ],
  plot: [
    '1500382017468-9049fed747ef', '1464822759023-fed622ff2c3b', '1500530855697-b586d89ba3ee',
    '1472214103451-9374bd1c798e', '1506744038136-46273834b3fb', '1470071459604-3b5ec3a7fe05'
  ],
  land: [
    '1500382017468-9049fed747ef', '1500530855697-b586d89ba3ee', '1472214103451-9374bd1c798e',
    '1506744038136-46273834b3fb', '1464822759023-fed622ff2c3b', '1501785888041-af3ef285b470'
  ],
  commercial: [
    '1486406146926-c627a92ad1ab', '1497366216548-37526070297c', '1497366811353-6870744d04b2',
    '1504384308090-c894fdcc538d', '1524758631624-e2822e304c36', '1497215842964-222b430dc094',
    '1497366754035-f200968a6e72', '1554469384-e58fac16e23a'
  ],
  hotel: [
    '1566073771259-6a8506099945', '1582719508461-905c673771fd', '1590490360182-c33d57733427'
  ]
};

const WIKIMEDIA_QUERIES = {
  villa: 'filetype:bitmap modern luxury villa architecture exterior',
  house: 'filetype:bitmap contemporary residential house exterior',
  apartment: 'filetype:bitmap modern apartment building exterior',
  penthouse: 'filetype:bitmap modern highrise apartment terrace',
  farmhouse: 'filetype:bitmap rural house garden courtyard',
  plot: 'filetype:bitmap green meadow land countryside',
  land: 'filetype:bitmap green farmland agricultural field',
  commercial: 'filetype:bitmap modern commercial glass office building',
  hotel: 'filetype:bitmap luxury hotel resort architecture pool'
};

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

const GALLERY_URLS = {
  'living-1.jpg': 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'living-2.jpg': 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'bedroom-1.jpg': 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'bedroom-2.jpg': 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'kitchen-1.jpg': 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'dining-1.jpg': 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'bath-1.jpg': 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'balcony-1.jpg': 'https://images.unsplash.com/photo-1560185008-b033106af5c3?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'garden-1.jpg': 'https://images.unsplash.com/photo-1558036117-15d82a90b9b1?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'pool-1.jpg': 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'plot-road.jpg': 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'land-aerial.jpg': 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'office-1.jpg': 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'office-2.jpg': 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'hotel-lobby.jpg': 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85',
  'hotel-dining.jpg': 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85'
};

const pools = {};
const usedUrls = new Set();
const seenHashes = new Set();

async function loadCategoryUrls(cat) {
  if (pools[cat]) return pools[cat];
  const unsplashUrls = (CURATED_UNSPLASH[cat] || []).map(
    id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85`
  );
  let wikimediaUrls = [];
  try {
    const q = WIKIMEDIA_QUERIES[cat] || WIKIMEDIA_QUERIES.house;
    const r = await fetch(
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrnamespace=6&gsrlimit=40&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=1200&format=json`,
      { headers: { 'User-Agent': 'ArunodayaRealEstate/1.0' } }
    );
    if (r.ok) {
      const j = await r.json();
      wikimediaUrls = Object.values(j.query?.pages || {})
        .map(p => p.imageinfo?.[0])
        .filter(info => info && info.mime === 'image/jpeg' && (info.thumbwidth || info.width) >= 1000 && (info.thumbwidth || info.width) > (info.thumbheight || info.height))
        .map(info => info.thumburl || info.url);
    }
  } catch {}
  pools[cat] = [...unsplashUrls, ...wikimediaUrls];
  return pools[cat];
}

async function downloadUniqueJpg(urls, destPath) {
  for (const url of urls) {
    if (usedUrls.has(url)) continue;
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'ArunodayaRealEstate/1.0' } });
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 25000 || buf[0] !== 0xff || buf[1] !== 0xd8) continue;
      const hash = crypto.createHash('sha256').update(buf).digest('hex');
      if (seenHashes.has(hash)) continue;
      usedUrls.add(url);
      seenHashes.add(hash);
      fs.writeFileSync(destPath, buf);
      return true;
    } catch {}
  }
  return false;
}

let count = 0;
for (const dest of DESTINATION_SLOTS) {
  const dir = path.join(baseDir, dest.folder);
  fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < 4; i++) {
    const fp = path.join(dir, `property-${i + 1}.jpg`);
    if (fs.existsSync(fp) && fs.statSync(fp).size >= 25000) {
      seenHashes.add(crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex'));
      count++;
      continue;
    }
    const urls = await loadCategoryUrls(dest.types[i]);
    const ok = await downloadUniqueJpg(urls, fp);
    if (!ok) throw new Error(`Could not download unique photo for ${dest.folder}/property-${i + 1}.jpg`);
    count++;
    console.log(`[${count}/84] Saved ${dest.folder}/property-${i + 1}.jpg`);
  }
}

for (const [name, url] of Object.entries(GALLERY_URLS)) {
  const fp = path.join(galleryDir, name);
  if (fs.existsSync(fp) && fs.statSync(fp).size >= 25000) continue;
  await downloadUniqueJpg([url], fp);
}

await downloadUniqueJpg(['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&h=900&fm=jpg&q=85'], path.join(baseDir, 'hero-showcase.jpg'));
await downloadUniqueJpg(['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&h=800&fm=jpg&q=85'], path.join(baseDir, 'fallback.jpg'));

console.log(`Done! Saved ${count}/84 property photographs + gallery into ${baseDir}`);

// Extracts songs from the frontend data file into server/seed/seed-songs.json
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', '..', 'src', 'data', 'songs.js');
const out = path.join(__dirname, '..', 'seed', 'seed-songs.json');

const content = fs.readFileSync(src, 'utf8');

// Grab the `const songs = [ ... ];` block
const match = content.match(/const songs\s*=\s*(\[[\s\S]*?\]);\s*$/m);
if (!match) {
  console.error('Could not find songs array');
  process.exit(1);
}

let arr;
try {
  arr = new Function(`return (${match[1]})`)();
} catch (err) {
  console.error('Parse failed:', err.message);
  process.exit(1);
}

function parseDuration(label) {
  const m = String(label).match(/^(\d+):(\d{1,2})$/);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  const n = Number(label);
  return Number.isFinite(n) ? n : 0;
}

const songs = arr.map((s) => ({
  title: s.title,
  artist: s.artist,
  language: s.language,
  category: s.category,
  album: s.album || '',
  description: s.description || '',
  tags: s.tags || [],
  cover: s.cover,
  audio: s.audio,
  duration: parseDuration(s.duration),
  durationLabel: s.duration || '',
  releaseYear: s.releaseYear || null,
  featured: false,
  trending: false,
  playCount: 0,
  favoriteCount: 0,
}));

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(songs, null, 2));
console.log(`Wrote ${songs.length} songs to ${out}`);

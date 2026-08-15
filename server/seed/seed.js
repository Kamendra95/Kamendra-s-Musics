const path = require('path');
const fs = require('fs');
const { model } = require('../models');

const SEED_SONGS = path.join(__dirname, 'seed-songs.json');

async function seed() {
  const Song = model('Song');
  const Artist = model('Artist');
  const Category = model('Category');
  const Setting = model('Setting');
  const User = model('User');

  const [songCount, artistCount, categoryCount, settingCount] = await Promise.all([
    Song.countDocuments({}),
    Artist.countDocuments({}),
    Category.countDocuments({}),
    Setting.countDocuments({}),
  ]);

  if (songCount === 0) {
    let songs = [];
    try {
      songs = JSON.parse(fs.readFileSync(SEED_SONGS, 'utf8'));
    } catch (err) {
      console.warn('[seed] Could not read seed-songs.json:', err.message);
    }
    if (songs.length) {
      await Song.insertMany(songs);
      console.log(`[seed] Imported ${songs.length} seed songs.`);
    }
  }

  if (artistCount === 0) {
    const DEFAULT_ARTISTS = [
      { name: 'Pawan Singh', image: '/images/artist-pawan.svg', bio: 'Bhojpuri superstar with a massive collection of hits.', category: 'Bhojpuri' },
      { name: 'Arijit Singh', image: '/images/artist-arijit.svg', bio: 'The voice of Bollywood romance.', category: 'Bollywood' },
      { name: 'Jubin Nautiyal', image: '/images/artist-jubin.svg', bio: 'Modern romantic singer.', category: 'Romantic' },
      { name: 'Neelkamal Singh', image: '/images/artist-neelkamal.svg', bio: 'Bhojpuri devotional and melody artist.', category: 'Bhojpuri' },
    ];
    await Artist.insertMany(DEFAULT_ARTISTS);
    console.log(`[seed] Imported ${DEFAULT_ARTISTS.length} seed artists.`);
  }

  if (categoryCount === 0) {
    const DEFAULT_CATEGORIES = [
      'Bhojpuri', 'Bollywood', 'Romantic', 'Devotional', 'Sad Songs', 'Trending',
    ].map((name) => ({ name }));
    await Category.insertMany(DEFAULT_CATEGORIES);
    console.log(`[seed] Imported ${DEFAULT_CATEGORIES.length} seed categories.`);
  }

  if (settingCount === 0) {
    await Setting.create({
      key: 'site',
      value: {
        siteName: "Kamendra's Songs",
        logo: '/images/logo.svg',
        themeColor: '#ff2d2d',
        heroTitle: "Kamendra's Songs",
        heroSubtitle: 'Listen. Relax. Repeat.',
        heroText: 'Your personal collection of Bhojpuri, Bollywood and romantic music.',
        footerText: "© Kamendra's Songs. All rights reserved.",
        contactEmail: '',
        contactPhone: '',
        contactAddress: '',
        social: { facebook: '', instagram: '', youtube: '', twitter: '' },
      },
    });
    console.log('[seed] Seeded default site settings.');
  }

  const adminExists = await User.findOne({ username: 'admin' });
  if (!adminExists) {
    await User.create({ username: 'admin', password: 'admin123', role: 'admin', name: 'Administrator' });
    console.log('[seed] Created admin user (admin / admin123).');
  }
}

module.exports = { seed };
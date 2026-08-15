const { model } = require('../models');
const { normalizeMany } = require('../utils/normalize');

function sumBy(list, key) {
  const map = new Map();
  for (const item of list) {
    const value = item[key] || 'Unknown';
    map.set(value, (map.get(value) || 0) + (Number(item.playCount) || 0));
  }
  return [...map.entries()]
    .map(([name, plays]) => ({ name, plays }))
    .sort((a, b) => b.plays - a.plays);
}

function countBy(list, key) {
  const map = new Map();
  for (const item of list) {
    const value = item[key] || 'Unknown';
    map.set(value, (map.get(value) || 0) + 1);
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

async function getStats(req, res, next) {
  try {
    const Song = model('Song');
    const Artist = model('Artist');
    const Category = model('Category');
    const Favorite = model('Favorite');

    const songs = normalizeMany(await Song.find({}));
    const [artistCount, categoryCount, favorites] = await Promise.all([
      Artist.countDocuments({}),
      Category.countDocuments({}),
      Favorite.find({ count: { $gt: 0 } }).sort({ count: -1 }),
    ]);

    const totalPlays = songs.reduce((sum, s) => sum + (Number(s.playCount) || 0), 0);
    const totalFavorites = songs.reduce((sum, s) => sum + (Number(s.favoriteCount) || 0), 0);

    const mostPlayed = [...songs]
      .sort((a, b) => (Number(b.playCount) || 0) - (Number(a.playCount) || 0))
      .slice(0, 10)
      .map((s) => ({ ...s, plays: Number(s.playCount) || 0 }));

    const topArtists = sumBy(songs, 'artist').slice(0, 10);
    const topCategories = sumBy(songs, 'category').slice(0, 10);

    const songsByArtist = sumBy(songs, 'artist');
    const songsByCategory = countBy(songs, 'category');

    const favoriteCounts = normalizeMany(favorites).map((f) => ({
      title: f.songTitle,
      artist: f.songArtist,
      cover: f.songCover,
      count: Number(f.count) || 0,
    }));

    const last30 = songs
      .filter((s) => s.createdAt)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 30);

    const playTimeline = last30.reverse().map((s) => ({
      date: new Date(s.createdAt).toISOString().slice(0, 10),
      plays: Number(s.playCount) || 0,
    }));

    const languages = countBy(songs, 'language');

    res.json({
      totals: {
        songs: songs.length,
        artists: artistCount || new Set(songs.map((s) => s.artist)).size,
        categories: categoryCount || new Set(songs.map((s) => s.category)).size,
        favorites: totalFavorites,
        plays: totalPlays,
      },
      mostPlayed,
      topArtists,
      topCategories,
      songsByArtist,
      songsByCategory,
      favoriteCounts,
      playTimeline,
      languages,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStats };
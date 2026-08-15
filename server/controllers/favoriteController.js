const { model } = require('../models');
const { normalize, normalizeMany } = require('../utils/normalize');

async function toggleFavorite(req, res, next) {
  try {
    const Favorite = model('Favorite');
    const Song = model('Song');
    const { songId, add } = req.body;
    if (!songId) return res.status(400).json({ message: 'songId is required.' });

    const song = await Song.findById(String(songId));
    const existing = await Favorite.findOne({ songId: String(songId) });

    if (existing) {
      const delta = add === false ? -1 : 1;
      const next = await Favorite.findByIdAndUpdate(existing._id, { $inc: { count: delta } }, { new: true });
      if (song) {
        await Song.findByIdAndUpdate(String(songId), {
          $set: { favoriteCount: Math.max(0, Number(next.count)) },
        });
      }
      return res.json({ favorite: normalize(next) });
    }

    if (add === false) return res.json({ favorite: null });

    const favorite = await Favorite.create({
      songId: String(songId),
      songTitle: song?.title || '',
      songCover: song?.cover || '',
      songArtist: song?.artist || '',
      count: 1,
    });
    if (song) {
      await Song.findByIdAndUpdate(String(songId), { $set: { favoriteCount: 1 } });
    }
    res.status(201).json({ favorite: normalize(favorite) });
  } catch (err) {
    next(err);
  }
}

async function getFavorites(req, res, next) {
  try {
    const Favorite = model('Favorite');
    const favorites = await Favorite.find({ count: { $gt: 0 } }).sort({ count: -1 });
    res.json({ favorites: normalizeMany(favorites) });
  } catch (err) {
    next(err);
  }
}

async function getFavoritesStats(req, res, next) {
  try {
    const Favorite = model('Favorite');
    const Song = model('Song');
    const favorites = await Favorite.find({ count: { $gt: 0 } }).sort({ count: -1 });

    const topSongs = normalizeMany(favorites).map((f) => ({
      songId: f.songId,
      title: f.songTitle,
      artist: f.songArtist,
      cover: f.songCover,
      count: Number(f.count) || 0,
    }));

    const trending = await Song.find({ trending: true }).sort({ playCount: -1 });
    res.json({
      favorites: topSongs,
      trendingSongs: normalizeMany(trending),
      totalFavorites: topSongs.reduce((sum, f) => sum + f.count, 0),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { toggleFavorite, getFavorites, getFavoritesStats };
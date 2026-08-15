const { model, db } = require('../models');
const { normalize, normalizeMany } = require('../utils/normalize');

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  title: { title: 1 },
  artist: { artist: 1 },
  plays: { playCount: -1 },
  duration: { duration: -1 },
};

function buildFilter(q) {
  const filter = {};
  if (q.search) {
    const re = q.search;
    if (db.connected) {
      filter.$or = [
        { title: { $regex: re, $options: 'i' } },
        { artist: { $regex: re, $options: 'i' } },
        { album: { $regex: re, $options: 'i' } },
        { category: { $regex: re, $options: 'i' } },
      ];
    } else {
      filter.$or = [
        { title: { $regex: re, $options: 'i' } },
        { artist: { $regex: re, $options: 'i' } },
        { album: { $regex: re, $options: 'i' } },
        { category: { $regex: re, $options: 'i' } },
      ];
    }
  }
  if (q.artist) filter.artist = q.artist;
  if (q.category) filter.category = q.category;
  if (q.language) filter.language = q.language;
  if (q.featured === 'true') filter.featured = true;
  if (q.trending === 'true') filter.trending = true;
  return filter;
}

async function getSongs(req, res, next) {
  try {
    const Song = model('Song');
    const filter = buildFilter(req.query);
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const sort = SORT_MAP[req.query.sort] || SORT_MAP.newest;

    const [items, total] = await Promise.all([
      Song.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
      Song.countDocuments(filter),
    ]);

    res.json({
      songs: normalizeMany(items),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
    });
  } catch (err) {
    next(err);
  }
}

async function getSong(req, res, next) {
  try {
    const Song = model('Song');
    const song = await Song.findById(req.params.id);
    if (!song) return res.status(404).json({ message: 'Song not found' });
    res.json({ song: normalize(song) });
  } catch (err) {
    next(err);
  }
}

async function createSong(req, res, next) {
  try {
    const Song = model('Song');
    const data = {
      title: (req.body.title || '').trim(),
      artist: (req.body.artist || '').trim(),
      category: (req.body.category || 'General').trim(),
      language: (req.body.language || '').trim(),
      album: (req.body.album || '').trim(),
      description: req.body.description || '',
      tags: splitTags(req.body.tags),
      cover: req.body.cover || '',
      audio: req.body.audio || '',
      audioSize: Number(req.body.audioSize) || 0,
      duration: Number(req.body.duration) || 0,
      durationLabel: req.body.durationLabel || '',
      releaseYear: req.body.releaseYear ? Number(req.body.releaseYear) : null,
      featured: req.body.featured === true || req.body.featured === 'true',
      trending: req.body.trending === true || req.body.trending === 'true',
      playCount: 0,
    };

    if (!data.title) return res.status(400).json({ message: 'Song title is required.' });
    if (!data.artist) return res.status(400).json({ message: 'Artist is required.' });
    if (!data.audio) return res.status(400).json({ message: 'Audio file is required.' });

    const song = await Song.create(data);
    res.status(201).json({ song: normalize(song), message: 'Song added successfully.' });
  } catch (err) {
    next(err);
  }
}

async function updateSong(req, res, next) {
  try {
    const Song = model('Song');
    const existing = await Song.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Song not found' });

    const body = req.body;
    const update = {};
    if (body.title !== undefined) update.title = String(body.title).trim();
    if (body.artist !== undefined) update.artist = String(body.artist).trim();
    if (body.category !== undefined) update.category = String(body.category).trim();
    if (body.language !== undefined) update.language = String(body.language).trim();
    if (body.album !== undefined) update.album = String(body.album).trim();
    if (body.description !== undefined) update.description = String(body.description);
    if (body.tags !== undefined) update.tags = splitTags(body.tags);
    if (body.cover !== undefined) update.cover = String(body.cover);
    if (body.audio !== undefined) update.audio = String(body.audio);
    if (body.audioSize !== undefined) update.audioSize = Number(body.audioSize) || 0;
    if (body.duration !== undefined) update.duration = Number(body.duration) || 0;
    if (body.durationLabel !== undefined) update.durationLabel = String(body.durationLabel || '');
    if (body.releaseYear !== undefined)
      update.releaseYear = body.releaseYear ? Number(body.releaseYear) : null;
    if (body.featured !== undefined) update.featured = body.featured === true || body.featured === 'true';
    if (body.trending !== undefined) update.trending = body.trending === true || body.trending === 'true';

    const song = await Song.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json({ song: normalize(song), message: 'Song updated successfully.' });
  } catch (err) {
    next(err);
  }
}

async function deleteSong(req, res, next) {
  try {
    const Song = model('Song');
    const removed = await Song.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Song not found' });

    const Favorite = model('Favorite');
    await Favorite.deleteMany({ songId: removed._id ? String(removed._id) : req.params.id });

    res.json({ id: req.params.id, message: 'Song deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

async function recordPlay(req, res, next) {
  try {
    const Song = model('Song');
    const song = await Song.findByIdAndUpdate(
      req.params.id,
      { $inc: { playCount: 1 } },
      { new: true }
    );
    if (!song) return res.status(404).json({ message: 'Song not found' });
    res.json({ playCount: Number(song.playCount) });
  } catch (err) {
    next(err);
  }
}

async function bulkCreate(req, res, next) {
  try {
    const { songs = [] } = req.body;
    if (!Array.isArray(songs) || songs.length === 0) {
      return res.status(400).json({ message: 'No songs provided in the payload.' });
    }

    const Song = model('Song');
    const created = [];
    const failed = [];
    for (const raw of songs) {
      try {
        const data = {
          title: String(raw.title || '').trim(),
          artist: String(raw.artist || '').trim(),
          category: String(raw.category || 'General').trim(),
          language: String(raw.language || '').trim(),
          album: String(raw.album || '').trim(),
          description: String(raw.description || ''),
          tags: splitTags(raw.tags),
          cover: String(raw.cover || ''),
          audio: String(raw.audio || ''),
          audioSize: Number(raw.audioSize) || 0,
          duration: Number(raw.duration) || 0,
          durationLabel: String(raw.durationLabel || ''),
          releaseYear: raw.releaseYear ? Number(raw.releaseYear) : null,
          featured: raw.featured === true || raw.featured === 'true',
          trending: raw.trending === true || raw.trending === 'true',
        };
        if (!data.title || !data.artist) {
          failed.push({ ...raw, error: 'Title and artist are required.' });
          continue;
        }
        const doc = await Song.create(data);
        created.push(normalize(doc));
      } catch (err) {
        failed.push({ ...raw, error: err.message });
      }
    }

    res.status(201).json({
      message: `Imported ${created.length} songs, failed ${failed.length}.`,
      imported: created.length,
      failedCount: failed.length,
      songs: created,
      errors: failed,
    });
  } catch (err) {
    next(err);
  }
}

function splitTags(tags) {
  if (Array.isArray(tags)) return tags.filter(Boolean).map((t) => String(t).trim());
  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
}

module.exports = {
  getSongs,
  getSong,
  createSong,
  updateSong,
  deleteSong,
  recordPlay,
  bulkCreate,
};
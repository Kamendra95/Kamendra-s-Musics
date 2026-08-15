const { model } = require('../models');
const { normalize, normalizeMany } = require('../utils/normalize');

async function getArtists(req, res, next) {
  try {
    const Artist = model('Artist');
    const Song = model('Song');
    const artists = await Artist.find({}).sort({ name: 1 });
    const list = normalizeMany(artists);

    for (const artist of list) {
      artist.songCount = await Song.countDocuments({ artist: artist.name });
    }
    res.json({ artists: list });
  } catch (err) {
    next(err);
  }
}

async function createArtist(req, res, next) {
  try {
    const Artist = model('Artist');
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Artist name is required.' });
    const artist = await Artist.create({
      name,
      image: String(req.body.image || ''),
      bio: String(req.body.bio || ''),
      category: String(req.body.category || 'General').trim(),
    });
    res.status(201).json({ artist: normalize(artist), message: 'Artist added successfully.' });
  } catch (err) {
    next(err);
  }
}

async function updateArtist(req, res, next) {
  try {
    const Artist = model('Artist');
    const artist = await Artist.findByIdAndUpdate(
      req.params.id,
      {
        name: String(req.body.name || '').trim(),
        image: String(req.body.image || ''),
        bio: String(req.body.bio || ''),
        category: String(req.body.category || 'General').trim(),
      },
      { new: true }
    );
    if (!artist) return res.status(404).json({ message: 'Artist not found' });
    res.json({ artist: normalize(artist), message: 'Artist updated successfully.' });
  } catch (err) {
    next(err);
  }
}

async function deleteArtist(req, res, next) {
  try {
    const Artist = model('Artist');
    const removed = await Artist.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Artist not found' });
    res.json({ id: req.params.id, message: 'Artist deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getArtists, createArtist, updateArtist, deleteArtist };
const mongoose = require('mongoose');

const songSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    artist: { type: String, required: true, trim: true },
    category: { type: String, default: 'General', trim: true },
    language: { type: String, default: '', trim: true },
    album: { type: String, default: '', trim: true },
    description: { type: String, default: '' },
    tags: [{ type: String }],
    cover: { type: String, default: '' },
    audio: { type: String, default: '' },
    audioSize: { type: Number, default: 0 },
    duration: { type: Number, default: 0 },
    durationLabel: { type: String, default: '' },
    releaseYear: { type: Number },
    featured: { type: Boolean, default: false },
    trending: { type: Boolean, default: false },
    playCount: { type: Number, default: 0 },
    favoriteCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

songSchema.index({ title: 'text', artist: 'text', category: 'text', album: 'text', language: 'text' });

module.exports = mongoose.model('Song', songSchema);

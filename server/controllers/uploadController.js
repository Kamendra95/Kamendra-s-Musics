const fs = require('fs');
const path = require('path');
const musicMetadata = require('music-metadata');

function publicUrl(req, filename, folder) {
  return `/uploads/${folder}/${filename}`;
}

async function getDuration(filePath) {
  try {
    const meta = await musicMetadata.parseFile(filePath);
    return Math.round(meta.format.duration || 0);
  } catch {
    return 0;
  }
}

async function uploadCover(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: 'No cover image uploaded.' });
    const url = publicUrl(req, req.file.filename, 'covers');
    res.status(201).json({
      url,
      filename: req.file.filename,
      originalname: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  } catch (err) {
    next(err);
  }
}

async function uploadAudio(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: 'No audio file uploaded.' });
    const url = publicUrl(req, req.file.filename, 'audio');
    const filePath = path.join(__dirname, '..', 'uploads', 'audio', req.file.filename);
    const duration = await getDuration(filePath);
    res.status(201).json({
      url,
      filename: req.file.filename,
      originalname: req.file.originalname,
      size: req.file.size,
      duration,
    });
  } catch (err) {
    next(err);
  }
}

async function uploadMultipleAudio(req, res, next) {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ message: 'No audio files uploaded.' });
    }
    const results = [];
    for (const file of files) {
      const filePath = path.join(__dirname, '..', 'uploads', 'audio', file.filename);
      const duration = await getDuration(filePath);
      results.push({
        url: publicUrl(req, file.filename, 'audio'),
        filename: file.filename,
        originalname: file.originalname,
        size: file.size,
        duration,
      });
    }
    res.status(201).json({ files: results });
  } catch (err) {
    next(err);
  }
}

async function deleteUpload(req, res, next) {
  try {
    const { type, filename } = req.body || {};
    const folder = type === 'audio' ? 'audio' : type === 'cover' ? 'covers' : null;
    if (!folder || !filename) return res.status(400).json({ message: 'type and filename are required.' });
    const filePath = path.join(__dirname, '..', 'uploads', folder, path.basename(filename));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.json({ message: 'File removed.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { uploadCover, uploadAudio, uploadMultipleAudio, deleteUpload };
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

const UPLOAD_ROOT = path.join(__dirname, '..', 'uploads');
const AUDIO_DIR = path.join(UPLOAD_ROOT, 'audio');
const COVER_DIR = path.join(UPLOAD_ROOT, 'covers');
ensureDir(AUDIO_DIR);
ensureDir(COVER_DIR);

const MAX_COVER_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_AUDIO_SIZE = 50 * 1024 * 1024; // 50 MB

function uniqueName(originalname) {
  const ext = path.extname(originalname).toLowerCase() || '.bin';
  return `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
}

function makeStorage(dir) {
  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename: (req, file, cb) => cb(null, uniqueName(file.originalname)),
  });
}

const coverFilter = (req, file, cb) => {
  const ok = /\.(jpg|jpeg|png|webp)$/i.test(file.originalname);
  if (!ok) return cb(new Error('Only jpg, jpeg, png and webp cover images are allowed.'));
  cb(null, true);
};

const audioFilter = (req, file, cb) => {
  if (!file.originalname.toLowerCase().endsWith('.mp3')) {
    return cb(new Error('Only .mp3 audio files are allowed.'));
  }
  cb(null, true);
};

const uploadCover = multer({
  storage: makeStorage(COVER_DIR),
  fileFilter: coverFilter,
  limits: { fileSize: MAX_COVER_SIZE },
});

const uploadAudio = multer({
  storage: makeStorage(AUDIO_DIR),
  fileFilter: audioFilter,
  limits: { fileSize: MAX_AUDIO_SIZE },
});

module.exports = { uploadCover, uploadAudio, AUDIO_DIR, COVER_DIR, UPLOAD_ROOT };

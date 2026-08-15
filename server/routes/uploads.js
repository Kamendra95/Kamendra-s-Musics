const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const { uploadCover, uploadAudio } = require('../middleware/upload');
const { requireAuth } = require('../middleware/auth');

router.post('/cover', requireAuth, uploadCover.single('cover'), uploadController.uploadCover);
router.post('/audio', requireAuth, uploadAudio.single('audio'), uploadController.uploadAudio);
router.post('/audios', requireAuth, uploadAudio.array('audios', 50), uploadController.uploadMultipleAudio);
router.delete('/', requireAuth, uploadController.deleteUpload);

module.exports = router;
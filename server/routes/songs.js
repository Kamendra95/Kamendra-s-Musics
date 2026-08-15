const express = require('express');
const router = express.Router();
const songController = require('../controllers/songController');
const { requireAuth } = require('../middleware/auth');

router.get('/', songController.getSongs);
router.get('/:id', songController.getSong);
router.post('/bulk', requireAuth, songController.bulkCreate);
router.post('/:id/play', songController.recordPlay);
router.post('/', requireAuth, songController.createSong);
router.put('/:id', requireAuth, songController.updateSong);
router.delete('/:id', requireAuth, songController.deleteSong);

module.exports = router;
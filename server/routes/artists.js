const express = require('express');
const router = express.Router();
const artistController = require('../controllers/artistController');
const { requireAuth } = require('../middleware/auth');

router.get('/', artistController.getArtists);
router.post('/', requireAuth, artistController.createArtist);
router.put('/:id', requireAuth, artistController.updateArtist);
router.delete('/:id', requireAuth, artistController.deleteArtist);

module.exports = router;
const express = require('express');
const router = express.Router();
const favoriteController = require('../controllers/favoriteController');
const { requireAuth } = require('../middleware/auth');

router.get('/stats', requireAuth, favoriteController.getFavoritesStats);
router.get('/', favoriteController.getFavorites);
router.post('/', favoriteController.toggleFavorite);

module.exports = router;
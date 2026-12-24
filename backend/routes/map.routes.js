const express = require('express');
const router = express.Router();
const mapController = require('../controllers/map.controller');
const eitherAuthMiddleware = require('../middlewares/eitherAuthMiddleware');

router.get('/get-coordinates', eitherAuthMiddleware, mapController.getCoordinates);
router.get('/suggestions', eitherAuthMiddleware, mapController.getSuggestions);

module.exports = router;

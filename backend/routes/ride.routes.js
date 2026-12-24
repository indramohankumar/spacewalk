const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/auth.middleware');
const driverAuthMiddleware = require('../middlewares/driverauthmiddleware');
const eitherAuthMiddleware = require('../middlewares/eitherAuthMiddleware');
const rideController = require('../controllers/ride.controller');

router.post('/create', authMiddleware, rideController.createRide);
router.get('/get-fare', authMiddleware, rideController.getFareEstimate);
router.get('/pending', driverAuthMiddleware, rideController.getPendingRides);
router.get('/current', eitherAuthMiddleware, rideController.getCurrentRide);
router.get('/history', eitherAuthMiddleware, rideController.getRideHistory);
router.patch('/:rideId/accept', driverAuthMiddleware, rideController.acceptRide);
router.patch('/:rideId/arrive', driverAuthMiddleware, rideController.arriveAtPickup);
router.patch('/:rideId/start', driverAuthMiddleware, rideController.startRide);
router.patch('/:rideId/complete', driverAuthMiddleware, rideController.completeRide);
router.patch('/:rideId/cancel', eitherAuthMiddleware, rideController.cancelRide);

module.exports = router;

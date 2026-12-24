const express = require('express');
const router = express.Router();
const {
    registerDriver,
    loginDriver,
    getDriverProfile,
    updateDriverLocation,
    updateDriverStatus,
    logoutDriver,
} = require('../controllers/drivercontroller');
const driverAuthMiddleware = require('../middlewares/driverauthmiddleware');

router.post('/register', registerDriver);
router.post('/login', loginDriver);
router.get('/profile', driverAuthMiddleware, getDriverProfile);
router.patch('/location', driverAuthMiddleware, updateDriverLocation);
router.patch('/status', driverAuthMiddleware, updateDriverStatus);
router.post('/logout', driverAuthMiddleware, logoutDriver);

module.exports = router;

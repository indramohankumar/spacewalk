const Driver = require('../models/drivermodel');
const { extractAndVerifyToken } = require('../utils/authHelper');

const driverAuthMiddleware = async (req, res, next) => {
    try {
        const { error, token, decoded } = await extractAndVerifyToken(req);
        if (error) {
            return res.status(401).json({ success: false, message: error });
        }

        const driver = await Driver.findById(decoded._id);
        if (!driver) {
            return res.status(401).json({ success: false, message: 'Driver not found' });
        }

        req.driver = driver;
        req.token = token;
        next();
    } catch (err) {
        console.error(err);
        return res.status(401).json({ success: false, message: 'Invalid token' });
    }
};

module.exports = driverAuthMiddleware;

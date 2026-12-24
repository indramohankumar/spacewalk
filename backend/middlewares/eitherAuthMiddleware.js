const User = require('../models/usermodel');
const Driver = require('../models/drivermodel');
const { extractAndVerifyToken } = require('../utils/authHelper');

const eitherAuthMiddleware = async (req, res, next) => {
    try {
        const { error, token, decoded } = await extractAndVerifyToken(req);
        if (error) {
            return res.status(401).json({ success: false, message: error });
        }

        if (decoded.role === 'driver') {
            const driver = await Driver.findById(decoded._id);
            if (driver) {
                req.driver = driver;
                req.token = token;
                return next();
            }
        } else {
            const user = await User.findById(decoded._id);
            if (user) {
                req.user = user;
                req.token = token;
                return next();
            }
        }

        return res.status(401).json({ success: false, message: 'Unauthorized access' });
    } catch (err) {
        console.error(err);
        return res.status(401).json({ success: false, message: 'Invalid token' });
    }
};

module.exports = eitherAuthMiddleware;

const User = require('../models/usermodel');
const { extractAndVerifyToken } = require('../utils/authHelper');

const authMiddleware = async (req, res, next) => {
    try {
        const { error, token, decoded } = await extractAndVerifyToken(req);
        if (error) {
            return res.status(401).json({ success: false, message: error });
        }

        const user = await User.findById(decoded._id);
        if (!user) {
            return res.status(401).json({ success: false, message: 'User not found' });
        }

        req.user = user;
        req.token = token;
        next();
    } catch (err) {
        console.error(err);
        return res.status(401).json({ success: false, message: 'Invalid token' });
    }
};

module.exports = authMiddleware;

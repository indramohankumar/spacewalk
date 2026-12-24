const jwt = require('jsonwebtoken');
const { isTokenBlacklisted } = require('./tokenBlacklist');

const extractAndVerifyToken = async (req) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return { error: 'Unauthorized access', token: null, decoded: null };
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        return { error: 'Unauthorized access', token: null, decoded: null };
    }

    if (await isTokenBlacklisted(token)) {
        return { error: 'Token has been invalidated', token: null, decoded: null };
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        return { error: null, token, decoded };
    } catch {
        return { error: 'Invalid token', token: null, decoded: null };
    }
};

module.exports = { extractAndVerifyToken };

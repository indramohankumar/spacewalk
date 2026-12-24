const redisClient = require('../config/redis');

const memoryBlacklist = new Map();

const blacklistToken = async (token, ttlSeconds = 7 * 24 * 60 * 60) => {
    if (!token) return;
    memoryBlacklist.set(token, Date.now() + ttlSeconds * 1000);

    if (redisClient.isReady) {
        try {
            await redisClient.set(`bl:${token}`, '1', { EX: ttlSeconds });
        } catch (err) {
            console.error('Redis blacklist set error:', err.message);
        }
    }
};

const isTokenBlacklisted = async (token) => {
    if (!token) return false;

    const memExpiry = memoryBlacklist.get(token);
    if (memExpiry) {
        if (Date.now() < memExpiry) return true;
        memoryBlacklist.delete(token);
    }

    if (redisClient.isReady) {
        try {
            const found = await redisClient.get(`bl:${token}`);
            return found === '1';
        } catch (err) {
            console.error('Redis blacklist get error:', err.message);
        }
    }

    return false;
};

module.exports = {
    blacklistToken,
    isTokenBlacklisted,
};

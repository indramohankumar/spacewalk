const { createClient } = require("redis");

const redisUrl = process.env.REDIS_URL || `redis://${process.env.REDIS_HOST || 'localhost'}:6379`;
const redisClient = createClient({
    url: redisUrl,
    socket: {
        reconnectStrategy: (retries) => Math.min(retries * 500, 10000),
    },
});

redisClient.on("connect", () => {
    console.log("Connected to Redis");
});

redisClient.on("error", (err) => {
    if (process.env.NODE_ENV !== "test") {
        console.error("Redis Error:", err.message || err);
    }
});

if (process.env.NODE_ENV !== "test") {
    redisClient.connect().catch((err) => {
        console.error("Redis initial connection failed:", err.message || err);
    });
}

module.exports = redisClient;

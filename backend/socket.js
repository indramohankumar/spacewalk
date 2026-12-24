const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const driverService = require('./services/driver.service');
const Ride = require('./models/ridemodel');
const redisClient = require('./config/redis');
const { isTokenBlacklisted } = require('./utils/tokenBlacklist');

let io;
const memorySockets = new Map();

const setSocketMapping = async (id, role, socketId) => {
    const key = `${role}:${id}`;
    memorySockets.set(key, socketId);
    if (redisClient.isReady) {
        try {
            await redisClient.set(key, socketId);
        } catch (err) {
            console.error('Redis setSocketMapping error:', err.message);
        }
    }
};

const deleteSocketMapping = async (id, role) => {
    const key = `${role}:${id}`;
    memorySockets.delete(key);
    if (redisClient.isReady) {
        try {
            await redisClient.del(key);
        } catch (err) {
            console.error('Redis deleteSocketMapping error:', err.message);
        }
    }
};

const getSocketId = async (id, role) => {
    if (role !== 'driver' && role !== 'user') return null;
    const key = `${role}:${id}`;
    if (redisClient.isReady) {
        try {
            const val = await redisClient.get(key);
            if (val) return val;
        } catch (err) {
            console.error('Redis getSocketId error:', err.message);
        }
    }
    return memorySockets.get(key) || null;
};

const verifySocketToken = async (token) => {
    if (!token) return null;
    if (await isTokenBlacklisted(token)) return null;
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        return null;
    }
};

const initializeSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: process.env.CORS_ORIGIN || '*',
        },
    });

    io.use(async (socket, next) => {
        const token = socket.handshake.auth?.token;
        if (token) {
            const decoded = await verifySocketToken(token);
            if (!decoded) {
                return next(new Error('Unauthorized socket token'));
            }
            socket.authDecoded = decoded;
        }
        next();
    });

    io.on('connection', (socket) => {
        socket.on('join', async (data = {}) => {
            try {
                let decoded = socket.authDecoded;
                if (!decoded && data.token) {
                    decoded = await verifySocketToken(data.token);
                }

                if (!decoded) {
                    socket.emit('auth-error', { message: 'Authentication required to join socket room' });
                    return;
                }

                const role = decoded.role === 'driver' ? 'driver' : 'user';
                const id = decoded._id.toString();

                if (role === 'driver') {
                    await setSocketMapping(id, 'driver', socket.id);
                    socket.driverId = id;
                    socket.join('drivers');

                    const activeRide = await Ride.findOne({
                        driver: id,
                        status: { $in: ['accepted', 'arrived', 'ongoing'] },
                    });
                    await driverService.setDriverStatus(id, activeRide ? 'busy' : 'online');
                } else {
                    await setSocketMapping(id, 'user', socket.id);
                    socket.userId = id;
                }
            } catch (err) {
                console.error('Socket join error:', err.message);
            }
        });

        socket.on('location-update', async (data = {}) => {
            try {
                const { latitude, longitude } = data;
                const driverId = socket.driverId;
                if (!driverId) return;

                const lat = Number(latitude);
                const lng = Number(longitude);
                if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

                await driverService.updateDriverLocation(driverId, lat, lng);

                const ride = await Ride.findOne({
                    driver: driverId,
                    status: { $in: ['accepted', 'arrived', 'ongoing'] },
                });
                if (!ride) return;

                const riderSocketId = await getSocketId(ride.rider.toString(), 'user');
                if (riderSocketId) {
                    io.to(riderSocketId).emit('driver-location-update', {
                        latitude: lat,
                        longitude: lng,
                    });
                }
            } catch (error) {
                console.error('Location update error:', error.message);
            }
        });

        socket.on('disconnect', async () => {
            if (socket.driverId) {
                await deleteSocketMapping(socket.driverId, 'driver');
                try {
                    const activeRide = await Ride.findOne({
                        driver: socket.driverId,
                        status: { $in: ['accepted', 'arrived', 'ongoing'] },
                    });
                    if (!activeRide) {
                        await driverService.setDriverStatus(socket.driverId, 'offline');
                    }
                } catch (err) {
                    console.error('Driver disconnect cleanup error:', err.message);
                }
            }
            if (socket.userId) {
                await deleteSocketMapping(socket.userId, 'user');
            }
        });
    });

    return io;
};

const getIO = () => {
    if (!io) {
        return null;
    }
    return io;
};

module.exports = { initializeSocket, getIO, getSocketId };

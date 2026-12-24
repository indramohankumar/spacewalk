const mongoose = require('mongoose');
const Driver = require('../models/drivermodel');
const redisClient = require('../config/redis');
const AppError = require('../utils/AppError');

const DRIVERS_GEO_KEY = 'drivers';

const updateDriverLocation = async (driverId, latitude, longitude) => {
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (!driverId || !Number.isFinite(lat) || !Number.isFinite(lng)) {
        throw new AppError('Valid driverId, latitude, and longitude are required', 400);
    }

    if (redisClient.isReady) {
        await redisClient.geoAdd(DRIVERS_GEO_KEY, {
            longitude: lng,
            latitude: lat,
            member: driverId.toString(),
        });
    }

    const updatedDriver = await Driver.findByIdAndUpdate(
        driverId,
        {
            location: {
                type: 'Point',
                coordinates: [lng, lat],
            },
        },
        { new: true }
    );

    return updatedDriver;
};

const removeDriverLocation = async (driverId) => {
    if (!driverId) return;
    if (redisClient.isReady) {
        try {
            await redisClient.zRem(DRIVERS_GEO_KEY, driverId.toString());
        } catch (err) {
            console.error('Redis zRem error:', err.message);
        }
    }
};

const setDriverStatus = async (driverId, status) => {
    if (!['online', 'offline', 'busy'].includes(status)) {
        throw new AppError('Invalid driver status', 400);
    }

    if (status === 'offline') {
        await removeDriverLocation(driverId);
    }

    return Driver.findByIdAndUpdate(driverId, { status }, { new: true });
};

const findNearbyDrivers = async (latitude, longitude, radius) => {
    const lat = Number(latitude);
    const lng = Number(longitude);
    const rad = Number(radius);

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(rad)) {
        throw new AppError('Valid latitude, longitude, and radius are required', 400);
    }

    let validDriverIds = [];

    if (redisClient.isReady) {
        const nearbyDriverIds = await redisClient.geoSearch(
            DRIVERS_GEO_KEY,
            { longitude: lng, latitude: lat },
            { radius: rad, unit: 'm' }
        );
        validDriverIds = nearbyDriverIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
    }

    if (validDriverIds.length > 0) {
        return Driver.find({
            _id: { $in: validDriverIds },
            status: 'online',
        });
    }

    return Driver.find({
        status: 'online',
        location: {
            $near: {
                $geometry: { type: 'Point', coordinates: [lng, lat] },
                $maxDistance: rad,
            },
        },
    });
};

module.exports = {
    updateDriverLocation,
    removeDriverLocation,
    setDriverStatus,
    findNearbyDrivers,
};

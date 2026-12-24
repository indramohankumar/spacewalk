const axios = require('axios');
const AppError = require('../utils/AppError');

const HEIGIT_PELIAS_BASE = 'https://api.heigit.org/pelias/v1';

const getCoordinates = async (address) => {
    if (!address || typeof address !== 'string' || !address.trim()) {
        throw new AppError('Address is required', 400);
    }

    try {
        const response = await axios.get(`${HEIGIT_PELIAS_BASE}/search`, {
            params: {
                api_key: process.env.ORS_API_KEY,
                text: address.trim(),
            },
            timeout: 10000,
        });

        const features = response.data?.features;
        if (!features || features.length === 0) {
            throw new AppError('No coordinates found for the given address', 404);
        }

        return {
            latitude: features[0].geometry.coordinates[1],
            longitude: features[0].geometry.coordinates[0],
        };
    } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError('Error fetching coordinates: ' + (error.response?.data?.message || error.message), 502);
    }
};

const getAutoCompleteSuggestions = async (input) => {
    if (!input || typeof input !== 'string' || !input.trim()) {
        throw new AppError('Input is required', 400);
    }

    try {
        const response = await axios.get(`${HEIGIT_PELIAS_BASE}/autocomplete`, {
            params: {
                api_key: process.env.ORS_API_KEY,
                text: input.trim(),
            },
            timeout: 10000,
        });

        const features = response.data?.features;
        if (!features) return [];
        return features.map((feature) => feature.properties.label || feature.properties.name);
    } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError('Error fetching suggestions: ' + (error.response?.data?.message || error.message), 502);
    }
};

const getDistanceAndTime = async (origin, destination) => {
    const pickupCoordinates = await getCoordinates(origin);
    const dropoffCoordinates = await getCoordinates(destination);

    try {
        const response = await axios.get(
            `http://router.project-osrm.org/route/v1/driving/${pickupCoordinates.longitude},${pickupCoordinates.latitude};${dropoffCoordinates.longitude},${dropoffCoordinates.latitude}`,
            {
                params: {
                    overview: 'full',
                    geometries: 'polyline',
                },
                timeout: 15000,
            }
        );

        if (response.data.code !== 'Ok' || !response.data.routes || response.data.routes.length === 0) {
            throw new AppError('No route found between these locations.', 404);
        }

        const route = response.data.routes[0];
        const distanceInKm = route.distance / 1000;
        const durationInMinutes = route.duration / 60;

        return {
            distance: distanceInKm,
            duration: durationInMinutes,
            pickupCoordinates,
            dropoffCoordinates,
            routeGeometry: route.geometry,
        };
    } catch (error) {
        if (error instanceof AppError) throw error;
        if (error.code === 'ECONNABORTED') {
            throw new AppError('Route calculation timed out. Please try again.', 504);
        }
        throw new AppError(error.response?.data?.message || 'Unable to calculate route and fare.', 502);
    }
};

const calculateFare = (distance, duration) => {
    const BASE_FARE = 40;
    const DISTANCE_RATE = 10;
    const TIME_RATE = 2;
    const fare = BASE_FARE + distance * DISTANCE_RATE + duration * TIME_RATE;
    return Math.round(fare);
};

module.exports = {
    getCoordinates,
    getDistanceAndTime,
    calculateFare,
    getAutoCompleteSuggestions,
};

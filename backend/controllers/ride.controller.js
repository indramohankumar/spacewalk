const rideService = require('../services/ride.service');

const handleError = (res, error) => {
    const status = error.statusCode || 500;
    return res.status(status).json({
        success: false,
        message: error.message || 'Internal Server Error',
    });
};

const createRide = async (req, res) => {
    try {
        const {
            pickupLocation,
            dropoffLocation,
            vehicleType,
            paymentMethod,
            razorpayOrderId,
            razorpayPaymentId,
        } = req.body;
        const rider = req.user._id;
        const ride = await rideService.createRide({
            rider,
            pickupLocation,
            dropoffLocation,
            vehicleType,
            paymentMethod,
            razorpayOrderId,
            razorpayPaymentId,
        });
        return res.status(201).json({
            success: true,
            message: 'Ride created successfully',
            data: ride,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

const getPendingRides = async (req, res) => {
    try {
        const pendingRides = await rideService.getPendingRides();
        return res.status(200).json({
            success: true,
            message: 'Pending rides fetched successfully',
            data: pendingRides,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

const acceptRide = async (req, res) => {
    try {
        const { rideId } = req.params;
        const driverId = req.driver._id;
        const ride = await rideService.acceptRide(rideId, driverId);
        return res.status(200).json({
            success: true,
            message: 'Ride accepted successfully',
            data: ride,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

const startRide = async (req, res) => {
    try {
        const { rideId } = req.params;
        const { otp } = req.body;
        const driverId = req.driver._id;
        const ride = await rideService.startRide(rideId, driverId, otp);
        return res.status(200).json({
            success: true,
            message: 'Ride started successfully',
            data: ride,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

const completeRide = async (req, res) => {
    try {
        const { rideId } = req.params;
        const driverId = req.driver._id;
        const ride = await rideService.completeRide(rideId, driverId);
        return res.status(200).json({
            success: true,
            message: 'Ride completed successfully',
            data: ride,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

const getFareEstimate = async (req, res) => {
    try {
        const { pickup, destination } = req.query;
        if (!pickup || !destination) {
            return res.status(400).json({
                success: false,
                message: 'Pickup and destination are required',
            });
        }
        const fareData = await rideService.getFareEstimate(pickup, destination);
        return res.status(200).json({
            success: true,
            data: fareData,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

const arriveAtPickup = async (req, res) => {
    try {
        const { rideId } = req.params;
        const driverId = req.driver._id;
        const ride = await rideService.arriveAtPickup(rideId, driverId);
        return res.status(200).json({
            success: true,
            message: 'Driver arrived at pickup location',
            data: ride,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

const cancelRide = async (req, res) => {
    try {
        const { rideId } = req.params;
        const userId = req.user?._id;
        const driverId = req.driver?._id;
        const ride = await rideService.cancelRide(rideId, userId, driverId);
        return res.status(200).json({
            success: true,
            message: 'Ride cancelled successfully',
            data: ride,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

const getCurrentRide = async (req, res) => {
    try {
        const ride = await rideService.getCurrentRide({
            userId: req.user?._id,
            driverId: req.driver?._id,
        });
        return res.status(200).json({
            success: true,
            data: ride,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

const getRideHistory = async (req, res) => {
    try {
        const history = await rideService.getRideHistory({
            userId: req.user?._id,
            driverId: req.driver?._id,
        });
        return res.status(200).json({
            success: true,
            data: history,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

module.exports = {
    createRide,
    getPendingRides,
    acceptRide,
    startRide,
    completeRide,
    getFareEstimate,
    arriveAtPickup,
    cancelRide,
    getCurrentRide,
    getRideHistory,
};

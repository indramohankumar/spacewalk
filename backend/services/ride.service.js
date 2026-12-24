const Ride = require('../models/ridemodel');
const { getIO, getSocketId } = require('../socket');
const mapsService = require('./maps.service');
const driverService = require('./driver.service');
const AppError = require('../utils/AppError');

const VEHICLE_MULTIPLIERS = {
    UberGo: 1,
    Sedan: 1.3,
    SUV: 1.8,
};

const ACTIVE_RIDE_STATUSES = ['requested', 'accepted', 'arrived', 'ongoing'];

const emitToUser = async (userId, event, payload) => {
    const io = getIO();
    if (!io || !userId) return;
    const riderSocketId = await getSocketId(userId.toString(), 'user');
    if (riderSocketId) {
        io.to(riderSocketId).emit(event, payload);
    }
};

const emitToDriver = async (driverId, event, payload) => {
    const io = getIO();
    if (!io || !driverId) return;
    const driverSocketId = await getSocketId(driverId.toString(), 'driver');
    if (driverSocketId) {
        io.to(driverSocketId).emit(event, payload);
    }
};

const emitToAllOnlineDrivers = (event, payload) => {
    const io = getIO();
    if (!io) return;
    io.to('drivers').emit(event, payload);
};

const createRide = async ({
    rider,
    pickupLocation,
    dropoffLocation,
    vehicleType = 'UberGo',
    paymentMethod = 'online',
    razorpayOrderId,
    razorpayPaymentId,
}) => {
    if (!rider || !pickupLocation || !dropoffLocation) {
        throw new AppError('Please provide pickup and dropoff locations', 400);
    }

    const multiplier = VEHICLE_MULTIPLIERS[vehicleType];
    if (!multiplier) {
        throw new AppError('Invalid vehicle type. Must be UberGo, Sedan, or SUV', 400);
    }

    if (!['online', 'cash'].includes(paymentMethod)) {
        throw new AppError('Invalid payment method', 400);
    }

    const {
        distance,
        duration,
        pickupCoordinates,
        dropoffCoordinates,
        routeGeometry,
    } = await mapsService.getDistanceAndTime(pickupLocation, dropoffLocation);

    const baseFare = mapsService.calculateFare(distance, duration);
    const fare = Math.round(baseFare * multiplier);
    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    const newRide = await Ride.create({
        rider,
        pickup: pickupLocation,
        destination: dropoffLocation,
        vehicleType,
        fare,
        distance: parseFloat(distance.toFixed(2)),
        duration: parseFloat(duration.toFixed(2)),
        pickupCoordinates,
        dropoffCoordinates,
        routeGeometry,
        paymentMethod,
        paymentStatus: razorpayPaymentId ? 'paid' : 'pending',
        razorpayOrderId,
        razorpayPaymentId,
        otp,
    });

    const riderView = newRide.toObject();
    const driverPayload = newRide.toObject();
    delete driverPayload.otp;

    const searchRadius = Number(process.env.DRIVER_SEARCH_RADIUS_METERS) || 50000;
    const nearbyDrivers = await driverService.findNearbyDrivers(
        pickupCoordinates.latitude,
        pickupCoordinates.longitude,
        searchRadius
    );

    const io = getIO();
    if (io) {
        for (const driver of nearbyDrivers) {
            await emitToDriver(driver._id, 'new-ride', driverPayload);
        }
    }

    return riderView;
};

const getPendingRides = async () => {
    return Ride.find({ status: 'requested' })
        .populate('rider', 'fullname')
        .sort({ createdAt: -1 });
};

const acceptRide = async (rideId, driverId) => {
    if (!rideId || !driverId) {
        throw new AppError('Ride ID and Driver ID are required', 400);
    }

    const updatedRide = await Ride.findOneAndUpdate(
        { _id: rideId, status: 'requested' },
        { driver: driverId, status: 'accepted' },
        { new: true }
    );

    if (!updatedRide) {
        const existing = await Ride.findById(rideId);
        if (!existing) {
            throw new AppError('Ride not found', 404);
        }
        throw new AppError('Ride is not available for acceptance', 409);
    }

    await driverService.setDriverStatus(driverId, 'busy');

    const populatedForRider = await Ride.findById(rideId)
        .populate('driver', 'fullname vehicle location')
        .populate('rider', 'fullname')
        .select('+otp');

    const rideForRider = populatedForRider.toObject();
    const rideForDriver = populatedForRider.toObject();
    delete rideForDriver.otp;

    await emitToUser(populatedForRider.rider._id, 'ride-accepted', rideForRider);
    emitToAllOnlineDrivers('ride-taken', { rideId: rideId.toString() });

    return rideForDriver;
};

const arriveAtPickup = async (rideId, driverId) => {
    if (!rideId || !driverId) {
        throw new AppError('Missing required parameters', 400);
    }

    const ride = await Ride.findById(rideId);
    if (!ride) {
        throw new AppError('Ride not found', 404);
    }
    if (!ride.driver || !ride.driver.equals(driverId)) {
        throw new AppError('You are not authorized to mark arrival for this ride', 403);
    }
    if (ride.status !== 'accepted') {
        throw new AppError('Ride is not in accepted state', 400);
    }

    ride.status = 'arrived';
    await ride.save();

    await emitToUser(ride.rider, 'driver-arrived', {
        rideId: ride._id,
        status: ride.status,
    });

    const populated = await Ride.findById(rideId)
        .populate('driver', 'fullname vehicle location')
        .populate('rider', 'fullname');
    return populated;
};

const startRide = async (rideId, driverId, otp) => {
    if (!rideId || !driverId || !otp) {
        throw new AppError('Missing required parameters', 400);
    }

    const ride = await Ride.findById(rideId).select('+otp');
    if (!ride) {
        throw new AppError('Ride not found', 404);
    }
    if (!ride.driver || !ride.driver.equals(driverId)) {
        throw new AppError('You are not authorized to start this ride', 403);
    }
    if (ride.status !== 'arrived') {
        throw new AppError('Driver has not arrived at pickup yet', 400);
    }
    if (ride.otp !== otp.toString().trim()) {
        throw new AppError('Invalid OTP', 400);
    }

    ride.status = 'ongoing';
    await ride.save();

    await emitToUser(ride.rider, 'ride-started', {
        rideId: ride._id,
        status: ride.status,
    });

    const populated = await Ride.findById(rideId)
        .populate('driver', 'fullname vehicle location')
        .populate('rider', 'fullname');
    return populated;
};

const completeRide = async (rideId, driverId) => {
    if (!rideId || !driverId) {
        throw new AppError('Missing required parameters', 400);
    }

    const ride = await Ride.findById(rideId);
    if (!ride) {
        throw new AppError('Ride not found', 404);
    }
    if (!ride.driver || !ride.driver.equals(driverId)) {
        throw new AppError('You are not authorized to complete this ride', 403);
    }
    if (ride.status !== 'ongoing') {
        throw new AppError('Ride is not in ongoing state', 400);
    }

    ride.status = 'completed';
    if (ride.paymentMethod === 'cash' && ride.paymentStatus === 'pending') {
        ride.paymentStatus = 'paid';
    }
    await ride.save();

    await driverService.setDriverStatus(driverId, 'online');

    await emitToUser(ride.rider, 'ride-completed', {
        rideId: ride._id,
        status: ride.status,
        fare: ride.fare,
        paymentStatus: ride.paymentStatus,
    });

    const populated = await Ride.findById(rideId)
        .populate('driver', 'fullname vehicle location')
        .populate('rider', 'fullname');
    return populated;
};

const getFareEstimate = async (pickupLocation, dropoffLocation) => {
    if (!pickupLocation || !dropoffLocation) {
        throw new AppError('Please provide pickup and dropoff locations', 400);
    }

    const { distance, duration, pickupCoordinates, dropoffCoordinates, routeGeometry } =
        await mapsService.getDistanceAndTime(pickupLocation, dropoffLocation);
    const baseFare = mapsService.calculateFare(distance, duration);

    const vehicles = [
        {
            type: 'UberGo',
            fare: Math.round(baseFare * VEHICLE_MULTIPLIERS.UberGo),
            eta: '2 mins',
            icon: '🚗',
        },
        {
            type: 'Sedan',
            fare: Math.round(baseFare * VEHICLE_MULTIPLIERS.Sedan),
            eta: '3 mins',
            icon: '🚘',
        },
        {
            type: 'SUV',
            fare: Math.round(baseFare * VEHICLE_MULTIPLIERS.SUV),
            eta: '5 mins',
            icon: '🚙',
        },
    ];

    return {
        vehicles,
        distance: parseFloat(distance.toFixed(2)),
        duration: parseFloat(duration.toFixed(2)),
        pickupCoordinates,
        dropoffCoordinates,
        routeGeometry,
    };
};

const cancelRide = async (rideId, userId, driverId) => {
    if (!rideId) {
        throw new AppError('Ride ID is required', 400);
    }

    const ride = await Ride.findById(rideId);
    if (!ride) {
        throw new AppError('Ride not found', 404);
    }
    if (ride.status === 'completed') {
        throw new AppError('Cannot cancel a completed ride', 400);
    }
    if (ride.status === 'cancelled') {
        throw new AppError('Ride is already cancelled', 400);
    }
    if (ride.status === 'ongoing') {
        throw new AppError('Cannot cancel an ongoing ride', 400);
    }

    let cancelledBy = '';
    if (userId) {
        if (!ride.rider.equals(userId)) {
            throw new AppError('You are not authorized to cancel this ride', 403);
        }
        cancelledBy = 'rider';
    } else if (driverId) {
        if (!ride.driver || !ride.driver.equals(driverId)) {
            throw new AppError('You are not authorized to cancel this ride', 403);
        }
        cancelledBy = 'driver';
    } else {
        throw new AppError('Unauthorized cancellation attempt', 401);
    }

    const previousStatus = ride.status;
    ride.status = 'cancelled';
    if (ride.paymentMethod === 'online' && ride.paymentStatus === 'paid') {
        ride.paymentStatus = 'refunded';
    }
    await ride.save();

    if (ride.driver) {
        await driverService.setDriverStatus(ride.driver, 'online');
    }

    const payload = {
        rideId: ride._id,
        status: ride.status,
        cancelledBy,
    };

    await emitToUser(ride.rider, 'ride-cancelled', payload);
    if (ride.driver) {
        await emitToDriver(ride.driver, 'ride-cancelled', payload);
    } else if (previousStatus === 'requested') {
        emitToAllOnlineDrivers('ride-taken', { rideId: ride._id.toString() });
    }

    return ride;
};

const getCurrentRide = async ({ userId, driverId }) => {
    if (userId) {
        return Ride.findOne({ rider: userId, status: { $in: ACTIVE_RIDE_STATUSES } })
            .populate('driver', 'fullname vehicle location')
            .populate('rider', 'fullname')
            .select('+otp')
            .sort({ createdAt: -1 });
    }

    if (driverId) {
        return Ride.findOne({ driver: driverId, status: { $in: ACTIVE_RIDE_STATUSES } })
            .populate('driver', 'fullname vehicle location')
            .populate('rider', 'fullname')
            .sort({ createdAt: -1 });
    }

    throw new AppError('Unauthorized', 401);
};

const getRideHistory = async ({ userId, driverId }) => {
    const filter = userId
        ? { rider: userId, status: { $in: ['completed', 'cancelled'] } }
        : { driver: driverId, status: { $in: ['completed', 'cancelled'] } };

    const rides = await Ride.find(filter)
        .populate('driver', 'fullname vehicle')
        .populate('rider', 'fullname')
        .sort({ createdAt: -1 })
        .limit(50);

    const completedRides = rides.filter((r) => r.status === 'completed');
    const totalAmount = completedRides.reduce((sum, r) => sum + (r.fare || 0), 0);

    return {
        rides,
        summary: {
            totalRides: rides.length,
            completedRides: completedRides.length,
            totalAmount,
        },
    };
};

module.exports = {
    VEHICLE_MULTIPLIERS,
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

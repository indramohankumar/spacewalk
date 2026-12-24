process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key';

const { describe, it, mock, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Ride = require('../models/ridemodel');
const rideService = require('../services/ride.service');
const mapsService = require('../services/maps.service');
const driverService = require('../services/driver.service');

describe('Ride Lifecycle Service', () => {
    afterEach(() => {
        mock.restoreAll();
    });

    it('returns vehicle-tiered fare estimates (UberGo 1x, Sedan 1.3x, SUV 1.8x)', async () => {
        mock.method(mapsService, 'getDistanceAndTime', async () => ({
            distance: 6,
            duration: 10,
            pickupCoordinates: { latitude: 28.61, longitude: 77.2 },
            dropoffCoordinates: { latitude: 28.63, longitude: 77.22 },
            routeGeometry: 'poly',
        }));

        const estimate = await rideService.getFareEstimate('A', 'B');
        // baseFare = 40 + 6*10 + 10*2 = 120
        assert.equal(estimate.vehicles[0].type, 'UberGo');
        assert.equal(estimate.vehicles[0].fare, 120);
        assert.equal(estimate.vehicles[1].type, 'Sedan');
        assert.equal(estimate.vehicles[1].fare, 156);
        assert.equal(estimate.vehicles[2].type, 'SUV');
        assert.equal(estimate.vehicles[2].fare, 216);
    });

    it('applies selected vehicleType multiplier and persists coordinates on createRide', async () => {
        let savedRideData = null;
        mock.method(mapsService, 'getDistanceAndTime', async () => ({
            distance: 6,
            duration: 10,
            pickupCoordinates: { latitude: 28.61, longitude: 77.2 },
            dropoffCoordinates: { latitude: 28.63, longitude: 77.22 },
            routeGeometry: 'poly_abc',
        }));
        mock.method(driverService, 'findNearbyDrivers', async () => []);
        mock.method(Ride, 'create', async (data) => {
            savedRideData = data;
            return {
                ...data,
                _id: new mongoose.Types.ObjectId(),
                toObject() {
                    return { ...this };
                },
            };
        });

        const riderId = new mongoose.Types.ObjectId();
        const ride = await rideService.createRide({
            rider: riderId,
            pickupLocation: 'Connaught Place',
            dropoffLocation: 'India Gate',
            vehicleType: 'SUV',
            paymentMethod: 'cash',
        });

        assert.equal(savedRideData.vehicleType, 'SUV');
        assert.equal(savedRideData.fare, 216);
        assert.equal(savedRideData.paymentMethod, 'cash');
        assert.equal(savedRideData.routeGeometry, 'poly_abc');
        assert.match(ride.otp, /^\d{4}$/);
    });

    it('throws 409 Conflict when acceptRide races on an already accepted ride', async () => {
        const rideId = new mongoose.Types.ObjectId();
        const driverId = new mongoose.Types.ObjectId();

        mock.method(Ride, 'findOneAndUpdate', async () => null);
        mock.method(Ride, 'findById', async () => ({ _id: rideId, status: 'accepted' }));

        await assert.rejects(
            () => rideService.acceptRide(rideId, driverId),
            (err) => err.statusCode === 409
        );
    });

    it('acceptRide strips otp from driver response', async () => {
        const rideId = new mongoose.Types.ObjectId();
        const driverId = new mongoose.Types.ObjectId();
        const riderId = new mongoose.Types.ObjectId();

        const populatedDoc = {
            _id: rideId,
            rider: { _id: riderId, fullname: { firstname: 'Alice', lastname: 'R' } },
            driver: { _id: driverId, fullname: { firstname: 'Bob', lastname: 'D' } },
            status: 'accepted',
            otp: '4321',
            toObject() {
                return {
                    _id: this._id,
                    rider: this.rider,
                    driver: this.driver,
                    status: this.status,
                    otp: this.otp,
                };
            },
        };

        mock.method(Ride, 'findOneAndUpdate', async () => ({ _id: rideId }));
        mock.method(driverService, 'setDriverStatus', async () => ({}));
        mock.method(Ride, 'findById', () => ({
            populate() { return this; },
            select: async () => populatedDoc,
        }));

        const driverResponse = await rideService.acceptRide(rideId, driverId);
        assert.equal(driverResponse.otp, undefined);
        assert.equal(driverResponse.status, 'accepted');
    });

    it('verifies OTP in startRide and completes ride freeing driver', async () => {
        const rideId = new mongoose.Types.ObjectId();
        const driverId = new mongoose.Types.ObjectId();
        const riderId = new mongoose.Types.ObjectId();

        const rideDoc = {
            _id: rideId,
            rider: riderId,
            driver: { equals: (id) => id.toString() === driverId.toString() },
            status: 'arrived',
            otp: '1234',
            paymentMethod: 'cash',
            paymentStatus: 'pending',
            async save() { return this; },
        };

        mock.method(Ride, 'findById', (id) => ({
            select: async () => rideDoc,
            populate() { return this; },
            then(resolve) { return resolve(rideDoc); },
        }));
        mock.method(driverService, 'setDriverStatus', async () => ({}));

        await assert.rejects(
            () => rideService.startRide(rideId, driverId, '9999'),
            (err) => err.statusCode === 400 && /Invalid OTP/.test(err.message)
        );

        await rideService.startRide(rideId, driverId, '1234');
        assert.equal(rideDoc.status, 'ongoing');

        await rideService.completeRide(rideId, driverId);
        assert.equal(rideDoc.status, 'completed');
        assert.equal(rideDoc.paymentStatus, 'paid');
    });

    it('rejects cancellation of ongoing or completed rides and unauthorized users', async () => {
        const rideId = new mongoose.Types.ObjectId();
        const riderId = new mongoose.Types.ObjectId();
        const otherId = new mongoose.Types.ObjectId();

        mock.method(Ride, 'findById', async () => ({
            _id: rideId,
            rider: { equals: (id) => id.toString() === riderId.toString() },
            status: 'ongoing',
        }));

        await assert.rejects(
            () => rideService.cancelRide(rideId, riderId, null),
            (err) => err.statusCode === 400
        );

        mock.restoreAll();
        mock.method(Ride, 'findById', async () => ({
            _id: rideId,
            rider: { equals: (id) => id.toString() === riderId.toString() },
            status: 'requested',
        }));

        await assert.rejects(
            () => rideService.cancelRide(rideId, otherId, null),
            (err) => err.statusCode === 403
        );
    });
});

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key';

const { describe, it, mock, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const User = require('../models/usermodel');
const Driver = require('../models/drivermodel');
const authMiddleware = require('../middlewares/auth.middleware');
const driverAuthMiddleware = require('../middlewares/driverauthmiddleware');
const eitherAuthMiddleware = require('../middlewares/eitherAuthMiddleware');
const authController = require('../controllers/authcontroller');
const { blacklistToken } = require('../utils/tokenBlacklist');

const createMockRes = () => {
    const res = {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        },
    };
    return res;
};

describe('Auth Middlewares & Registration Security', () => {
    afterEach(() => {
        mock.restoreAll();
    });

    it('rejects requests without Bearer token with 401 and proper success key', async () => {
        const req = { headers: {} };
        const res = createMockRes();
        let nextCalled = false;

        await authMiddleware(req, res, () => {
            nextCalled = true;
        });

        assert.equal(nextCalled, false);
        assert.equal(res.statusCode, 401);
        assert.equal(res.body.success, false);
        assert.equal(res.body.sucess, undefined);
    });

    it('authenticates valid rider token and blocks blacklisted token after logout', async () => {
        const userId = new mongoose.Types.ObjectId();
        const user = new User({
            _id: userId,
            fullname: { firstname: 'Alice', lastname: 'Smith' },
            email: 'alice@example.com',
            password: 'hashedpassword',
            role: 'rider',
        });
        const token = user.generateAuthToken();

        mock.method(User, 'findById', async () => user);

        const req = { headers: { authorization: `Bearer ${token}` } };
        const res = createMockRes();
        let nextCalled = false;

        await authMiddleware(req, res, () => {
            nextCalled = true;
        });

        assert.equal(nextCalled, true);
        assert.equal(req.user._id.toString(), userId.toString());

        await blacklistToken(token, 60);
        const req2 = { headers: { authorization: `Bearer ${token}` } };
        const res2 = createMockRes();
        let next2 = false;

        await authMiddleware(req2, res2, () => {
            next2 = true;
        });

        assert.equal(next2, false);
        assert.equal(res2.statusCode, 401);
    });

    it('authenticates drivers in driverAuthMiddleware and eitherAuthMiddleware', async () => {
        const driverId = new mongoose.Types.ObjectId();
        const driver = new Driver({
            _id: driverId,
            fullname: { firstname: 'Bob', lastname: 'Driver' },
            email: 'bob@example.com',
            password: 'hashedpassword',
            vehicle: { color: 'Black', plateNumber: 'DL01AB1234', model: 'Swift', capacity: 4 },
            role: 'driver',
        });
        const token = driver.generateAuthToken();

        mock.method(Driver, 'findById', async () => driver);

        const req1 = { headers: { authorization: `Bearer ${token}` } };
        const res1 = createMockRes();
        let next1 = false;
        await driverAuthMiddleware(req1, res1, () => {
            next1 = true;
        });
        assert.equal(next1, true);
        assert.equal(req1.driver._id.toString(), driverId.toString());

        const req2 = { headers: { authorization: `Bearer ${token}` } };
        const res2 = createMockRes();
        let next2 = false;
        await eitherAuthMiddleware(req2, res2, () => {
            next2 = true;
        });
        assert.equal(next2, true);
        assert.equal(req2.driver._id.toString(), driverId.toString());
    });

    it('forces role=rider on registerUser even if client supplies another role', async () => {
        let createdPayload = null;
        mock.method(User, 'findOne', async () => null);
        mock.method(User, 'hashPassword', async () => 'hashed_pw');
        mock.method(User, 'create', async (data) => {
            createdPayload = data;
            return new User({ _id: new mongoose.Types.ObjectId(), ...data });
        });

        const req = {
            body: {
                fullname: { firstname: 'Charlie', lastname: 'User' },
                email: 'charlie@example.com',
                password: 'password123',
                role: 'driver',
            },
        };
        const res = createMockRes();

        await authController.registerUser(req, res);

        assert.equal(res.statusCode, 201);
        assert.equal(createdPayload.role, 'rider');
        assert.equal(res.body.user.password, undefined);
    });
});

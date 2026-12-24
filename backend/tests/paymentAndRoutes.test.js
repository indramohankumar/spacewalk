process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key';
process.env.RAZORPAY_KEY_SECRET = 'test-rzp-secret';
process.env.RAZORPAY_WEBHOOK_SECRET = 'test-webhook-secret';

const { describe, it, before, after, mock, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const http = require('http');
const app = require('../app');
const paymentService = require('../services/payment.service');
const Ride = require('../models/ridemodel');

describe('Payment Service & Express HTTP Routes Integration', () => {
    let server;
    let baseUrl;

    before(async () => {
        server = http.createServer(app);
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
    });

    after(async () => {
        await new Promise((resolve) => server.close(resolve));
    });

    afterEach(() => {
        mock.restoreAll();
    });

    it('verifies valid Razorpay HMAC signature and rejects tampered signatures', () => {
        const orderId = 'order_test_123';
        const paymentId = 'pay_test_456';
        const validSig = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${orderId}|${paymentId}`)
            .digest('hex');

        assert.equal(paymentService.verifyPayment(orderId, paymentId, validSig), true);
        assert.equal(paymentService.verifyPayment(orderId, paymentId, 'tampered_sig'), false);
    });

    it('responds 200 on / and /health and 404 on unknown routes', async () => {
        const rootRes = await fetch(`${baseUrl}/`);
        assert.equal(rootRes.status, 200);
        assert.equal(await rootRes.text(), 'Uber backend server is running');

        const healthRes = await fetch(`${baseUrl}/health`);
        assert.equal(healthRes.status, 200);
        const healthBody = await healthRes.json();
        assert.equal(healthBody.status, 'ok');

        const notFoundRes = await fetch(`${baseUrl}/does-not-exist`);
        assert.equal(notFoundRes.status, 404);
        const notFoundBody = await notFoundRes.json();
        assert.equal(notFoundBody.success, false);
    });

    it('protects /rides/current, /payments/create-order, and /payments/verify with 401', async () => {
        const rideRes = await fetch(`${baseUrl}/rides/current`);
        assert.equal(rideRes.status, 401);

        const orderRes = await fetch(`${baseUrl}/payments/create-order`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount: 150 }),
        });
        assert.equal(orderRes.status, 401);

        const verifyRes = await fetch(`${baseUrl}/payments/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
        });
        assert.equal(verifyRes.status, 401);
    });

    it('verifies Razorpay webhook HMAC signature and updates Ride paymentStatus', async () => {
        let updatedQuery = null;
        let updatedDoc = null;
        mock.method(Ride, 'findOneAndUpdate', async (query, update) => {
            updatedQuery = query;
            updatedDoc = update;
            return {};
        });

        const payload = JSON.stringify({
            event: 'payment.captured',
            payload: {
                payment: {
                    entity: { id: 'pay_999', order_id: 'order_999' },
                },
            },
        });

        const validSig = crypto
            .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
            .update(payload)
            .digest('hex');

        const badRes = await fetch(`${baseUrl}/payments/webhook`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-razorpay-signature': 'bad_sig',
            },
            body: payload,
        });
        assert.equal(badRes.status, 400);

        const okRes = await fetch(`${baseUrl}/payments/webhook`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-razorpay-signature': validSig,
            },
            body: payload,
        });
        assert.equal(okRes.status, 200);
        assert.deepEqual(updatedQuery, { razorpayOrderId: 'order_999' });
        assert.deepEqual(updatedDoc, { paymentStatus: 'paid', razorpayPaymentId: 'pay_999' });
    });
});

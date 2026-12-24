const crypto = require('crypto');
const paymentService = require('../services/payment.service');
const Ride = require('../models/ridemodel');

const createOrder = async (req, res) => {
    try {
        const { amount } = req.body;
        if (!amount || Number(amount) <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid amount is required',
            });
        }
        const order = await paymentService.createOrder(Number(amount));
        return res.status(201).json(order);
    } catch (error) {
        console.error('Error creating order:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to create order',
        });
    }
};

const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
        } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: 'Missing Razorpay payment fields',
            });
        }

        const isValid = paymentService.verifyPayment(
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        );

        if (!isValid) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment signature',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Payment verified successfully',
        });
    } catch (error) {
        console.error('Error verifying payment:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to verify payment',
        });
    }
};

const handleWebhook = async (req, res) => {
    try {
        const signature = req.headers['x-razorpay-signature'];
        if (!signature || !process.env.RAZORPAY_WEBHOOK_SECRET) {
            return res.status(400).json({
                success: false,
                message: 'Missing webhook signature or secret',
            });
        }

        const rawBody = Buffer.isBuffer(req.body)
            ? req.body
            : JSON.stringify(req.body);

        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
            .update(rawBody)
            .digest('hex');

        if (signature !== expectedSignature) {
            return res.status(400).json({
                success: false,
                message: 'Invalid webhook signature',
            });
        }

        const eventPayload = Buffer.isBuffer(req.body)
            ? JSON.parse(req.body.toString('utf8'))
            : req.body;

        const paymentEntity = eventPayload?.payload?.payment?.entity;
        if (paymentEntity?.order_id) {
            if (eventPayload.event === 'payment.captured') {
                await Ride.findOneAndUpdate(
                    { razorpayOrderId: paymentEntity.order_id },
                    { paymentStatus: 'paid', razorpayPaymentId: paymentEntity.id }
                );
            } else if (eventPayload.event === 'payment.failed') {
                await Ride.findOneAndUpdate(
                    { razorpayOrderId: paymentEntity.order_id },
                    { paymentStatus: 'failed' }
                );
            }
        }

        return res.status(200).json({ success: true });
    } catch (error) {
        console.error('Webhook error:', error);
        return res.status(500).json({ success: false });
    }
};

module.exports = {
    createOrder,
    verifyPayment,
    handleWebhook,
};

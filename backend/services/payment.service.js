const crypto = require('crypto');
const razorpay = require('../config/razorpay');
const AppError = require('../utils/AppError');

const createOrder = async (amount) => {
    if (!razorpay) {
        throw new AppError('Payment gateway is not configured', 503);
    }

    const options = {
        amount: Math.round(amount * 100),
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
    };
    const order = await razorpay.orders.create(options);
    return order;
};

const verifyPayment = (razorpay_order_id, razorpay_payment_id, razorpay_signature) => {
    if (!process.env.RAZORPAY_KEY_SECRET) {
        throw new AppError('Payment gateway secret is not configured', 503);
    }

    const generatedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

    return generatedSignature === razorpay_signature;
};

module.exports = {
    createOrder,
    verifyPayment,
};

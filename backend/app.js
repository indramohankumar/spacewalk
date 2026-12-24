const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const redisClient = require('./config/redis');
const authRoutes = require('./routes/auth.routes');
const driverRoutes = require('./routes/driver.routes');
const rideRoutes = require('./routes/ride.routes');
const mapRoutes = require('./routes/map.routes');
const paymentRoutes = require('./routes/payment.routes');

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use('/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/users', authRoutes);
app.use('/drivers', driverRoutes);
app.use('/rides', rideRoutes);
app.use('/maps', mapRoutes);
app.use('/payments', paymentRoutes);

app.get('/', (req, res) => {
    res.send('Uber backend server is running');
});

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        redis: redisClient.isReady ? 'connected' : 'disconnected',
    });
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
    });
});

module.exports = app;

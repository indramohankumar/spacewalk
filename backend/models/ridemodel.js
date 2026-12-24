const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema(
    {
        rider: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        driver: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Driver",
        },
        pickup: {
            type: String,
            required: true,
        },
        destination: {
            type: String,
            required: true,
        },
        vehicleType: {
            type: String,
            enum: ["UberGo", "Sedan", "SUV"],
            default: "UberGo",
        },
        fare: {
            type: Number,
            required: true,
        },
        distance: {
            type: Number,
        },
        duration: {
            type: Number,
        },
        pickupCoordinates: {
            latitude: Number,
            longitude: Number,
        },
        dropoffCoordinates: {
            latitude: Number,
            longitude: Number,
        },
        routeGeometry: {
            type: String,
        },
        status: {
            type: String,
            enum: [
                "requested",
                "accepted",
                "arrived",
                "ongoing",
                "completed",
                "cancelled",
            ],
            default: "requested",
        },
        paymentMethod: {
            type: String,
            enum: ["online", "cash"],
            default: "online",
        },
        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "failed", "refunded"],
            default: "pending",
        },
        razorpayOrderId: {
            type: String,
        },
        razorpayPaymentId: {
            type: String,
        },
        otp: {
            type: String,
            select: false,
        },
    },
    {
        timestamps: true,
    }
);

const Ride = mongoose.model("Ride", rideSchema);
module.exports = Ride;

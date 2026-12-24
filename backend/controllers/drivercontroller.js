const Driver = require('../models/drivermodel');
const driverService = require('../services/driver.service');
const { blacklistToken } = require('../utils/tokenBlacklist');

const registerDriver = async (req, res) => {
    try {
        const { fullname, email, password, vehicle, location } = req.body;
        if (!fullname || !fullname.firstname || !email || !password || !vehicle) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            });
        }

        if (fullname.firstname.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message: "First name must be at least 3 characters",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters",
            });
        }

        const existingDriver = await Driver.findOne({ email: email.toLowerCase().trim() });
        if (existingDriver) {
            return res.status(400).json({
                success: false,
                message: "Driver already exists",
            });
        }

        const hashedPassword = await Driver.hashPassword(password);

        const driverData = {
            fullname: {
                firstname: fullname.firstname,
                lastname: fullname.lastname,
            },
            email,
            password: hashedPassword,
            vehicle,
            role: "driver",
        };

        if (location) {
            driverData.location = location;
        }

        const newDriver = await Driver.create(driverData);
        const token = newDriver.generateAuthToken();
        const driverObj = newDriver.toObject();
        delete driverObj.password;

        return res.status(201).json({
            success: true,
            message: "Driver registered successfully",
            token,
            driver: driverObj,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

const loginDriver = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password",
            });
        }

        const driver = await Driver.findOne({ email: email.toLowerCase().trim() }).select("+password");
        if (!driver) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const isMatch = await driver.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const token = driver.generateAuthToken();
        const driverObj = driver.toObject();
        delete driverObj.password;

        return res.status(200).json({
            success: true,
            message: "Driver logged in successfully",
            token,
            driver: driverObj,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

const getDriverProfile = async (req, res) => {
    try {
        return res.status(200).json({
            success: true,
            driver: req.driver,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

const updateDriverLocation = async (req, res) => {
    try {
        const { latitude, longitude } = req.body;
        const driverId = req.driver._id;
        const driver = await driverService.updateDriverLocation(
            driverId,
            latitude,
            longitude
        );
        return res.status(200).json({
            success: true,
            message: "Driver location updated successfully",
            data: driver,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message,
        });
    }
};

const updateDriverStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const driver = await driverService.setDriverStatus(req.driver._id, status);
        return res.status(200).json({
            success: true,
            message: `Driver is now ${status}`,
            driver,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message,
        });
    }
};

const logoutDriver = async (req, res) => {
    try {
        if (req.driver?._id) {
            await driverService.setDriverStatus(req.driver._id, 'offline');
        }
        if (req.token) {
            await blacklistToken(req.token);
        }
        return res.status(200).json({
            success: true,
            message: "Driver logged out successfully",
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

module.exports = {
    registerDriver,
    loginDriver,
    getDriverProfile,
    updateDriverLocation,
    updateDriverStatus,
    logoutDriver,
};

const mapService = require('../services/maps.service');

const getCoordinates = async (req, res) => {
    try {
        const { address } = req.query;
        if (!address) {
            return res.status(400).json({ success: false, message: 'Address is required in query params' });
        }

        const coordinates = await mapService.getCoordinates(address);

        return res.status(200).json({
            success: true,
            data: coordinates,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message,
        });
    }
};

const getSuggestions = async (req, res) => {
    try {
        const { input } = req.query;
        if (!input) {
            return res.status(400).json({ success: false, message: 'Input is required in query params' });
        }

        const suggestions = await mapService.getAutoCompleteSuggestions(input);

        return res.status(200).json({
            success: true,
            suggestions,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    getCoordinates,
    getSuggestions,
};

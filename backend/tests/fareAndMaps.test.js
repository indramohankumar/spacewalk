process.env.NODE_ENV = 'test';
process.env.ORS_API_KEY = 'test-ors-key';

const { describe, it, mock, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const axios = require('axios');
const mapsService = require('../services/maps.service');

describe('Maps & Fare Service', () => {
    afterEach(() => {
        mock.restoreAll();
    });

    it('calculates fare accurately and rounds to nearest integer', () => {
        // 40 + 5.2*10 + 12*2 = 40 + 52 + 24 = 116
        assert.equal(mapsService.calculateFare(5.2, 12), 116);
        // 40 + 0 + 0 = 40
        assert.equal(mapsService.calculateFare(0, 0), 40);
    });

    it('uses api.heigit.org/pelias/v1/search for geocoding', async () => {
        let calledUrl = '';
        mock.method(axios, 'get', async (url) => {
            calledUrl = url;
            return {
                data: {
                    features: [{ geometry: { coordinates: [77.209, 28.6139] } }],
                },
            };
        });

        const coords = await mapsService.getCoordinates('Connaught Place, New Delhi');
        assert.equal(calledUrl, 'https://api.heigit.org/pelias/v1/search');
        assert.deepEqual(coords, { latitude: 28.6139, longitude: 77.209 });
    });

    it('throws 404 AppError when address yields no features', async () => {
        mock.method(axios, 'get', async () => ({ data: { features: [] } }));

        await assert.rejects(
            () => mapsService.getCoordinates('Nonexistent Place XYZ'),
            (err) => err.statusCode === 404 && /No coordinates found/.test(err.message)
        );
    });

    it('uses api.heigit.org/pelias/v1/autocomplete for suggestions', async () => {
        let calledUrl = '';
        mock.method(axios, 'get', async (url) => {
            calledUrl = url;
            return {
                data: {
                    features: [
                        { properties: { label: 'India Gate, New Delhi' } },
                        { properties: { name: 'Indira Gandhi Airport' } },
                    ],
                },
            };
        });

        const suggestions = await mapsService.getAutoCompleteSuggestions('India');
        assert.equal(calledUrl, 'https://api.heigit.org/pelias/v1/autocomplete');
        assert.deepEqual(suggestions, ['India Gate, New Delhi', 'Indira Gandhi Airport']);
    });

    it('calculates distance, duration, coordinates, and polyline from OSRM', async () => {
        let callCount = 0;
        mock.method(axios, 'get', async (url) => {
            callCount += 1;
            if (url.includes('pelias/v1/search')) {
                return {
                    data: {
                        features: [
                            {
                                geometry: {
                                    coordinates: callCount === 1 ? [77.209, 28.6139] : [77.2295, 28.6129],
                                },
                            },
                        ],
                    },
                };
            }
            return {
                data: {
                    code: 'Ok',
                    routes: [{ distance: 4200, duration: 600, geometry: 'encodedPolyline123' }],
                },
            };
        });

        const result = await mapsService.getDistanceAndTime('Origin', 'Destination');
        assert.equal(result.distance, 4.2);
        assert.equal(result.duration, 10);
        assert.equal(result.routeGeometry, 'encodedPolyline123');
        assert.deepEqual(result.pickupCoordinates, { latitude: 28.6139, longitude: 77.209 });
        assert.deepEqual(result.dropoffCoordinates, { latitude: 28.6129, longitude: 77.2295 });
    });
});

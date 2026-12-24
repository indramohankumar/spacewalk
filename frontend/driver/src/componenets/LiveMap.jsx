import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
});

const driverIcon = new L.DivIcon({
    html: '<div style="font-size:24px;">🚖</div>',
    className: 'driver-icon',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
});

function decodePolyline(encoded) {
    if (!encoded) return [];
    const points = [];
    let index = 0;
    let lat = 0;
    let lng = 0;

    while (index < encoded.length) {
        let shift = 0;
        let result = 0;
        let byte;
        do {
            byte = encoded.charCodeAt(index++) - 63;
            result |= (byte & 0x1f) << shift;
            shift += 5;
        } while (byte >= 0x20);
        const deltaLat = result & 1 ? ~(result >> 1) : result >> 1;
        lat += deltaLat;

        shift = 0;
        result = 0;
        do {
            byte = encoded.charCodeAt(index++) - 63;
            result |= (byte & 0x1f) << shift;
            shift += 5;
        } while (byte >= 0x20);
        const deltaLng = result & 1 ? ~(result >> 1) : result >> 1;
        lng += deltaLng;

        points.push([lat / 1e5, lng / 1e5]);
    }
    return points;
}

function MapBounds({ positions, center }) {
    const map = useMap();

    useEffect(() => {
        if (positions.length > 1) {
            map.fitBounds(positions, { padding: [50, 50] });
        } else if (center) {
            map.setView(center, map.getZoom());
        }
    }, [positions, center, map]);

    return null;
}

function LiveMap({ driverLocation, pickup, destination, route }) {
    const decodedRoute = useMemo(() => decodePolyline(route), [route]);

    const markerPositions = useMemo(() => {
        const pts = [];
        if (driverLocation?.latitude != null && driverLocation?.longitude != null) {
            pts.push([driverLocation.latitude, driverLocation.longitude]);
        }
        if (pickup?.latitude != null && pickup?.longitude != null) {
            pts.push([pickup.latitude, pickup.longitude]);
        }
        if (destination?.latitude != null && destination?.longitude != null) {
            pts.push([destination.latitude, destination.longitude]);
        }
        return pts;
    }, [driverLocation, pickup, destination]);

    const center = useMemo(() => {
        if (driverLocation?.latitude != null && driverLocation?.longitude != null) {
            return [driverLocation.latitude, driverLocation.longitude];
        }
        if (pickup?.latitude != null && pickup?.longitude != null) {
            return [pickup.latitude, pickup.longitude];
        }
        return [28.6139, 77.209];
    }, [driverLocation, pickup]);

    return (
        <div className="h-full w-full z-0 relative">
            <MapContainer
                center={center}
                zoom={13}
                zoomControl={false}
                style={{ height: '100%', width: '100%', zIndex: 0 }}
            >
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                />
                <MapBounds positions={markerPositions} center={center} />

                {driverLocation && (
                    <Marker
                        position={[driverLocation.latitude, driverLocation.longitude]}
                        icon={driverIcon}
                    />
                )}
                {pickup?.latitude != null && (
                    <Marker position={[pickup.latitude, pickup.longitude]} />
                )}
                {destination?.latitude != null && (
                    <Marker position={[destination.latitude, destination.longitude]} />
                )}
                {decodedRoute.length > 0 && (
                    <Polyline positions={decodedRoute} color="#000000" weight={4} opacity={0.8} />
                )}
            </MapContainer>
        </div>
    );
}

export default LiveMap;

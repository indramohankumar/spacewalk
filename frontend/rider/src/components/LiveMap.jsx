import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import polylineDecoder from '@mapbox/polyline';
import 'leaflet/dist/leaflet.css';
import { Plus, Minus, Crosshair, Clock, Route } from 'lucide-react';

const pickupIcon = new L.DivIcon({
  html: `
    <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
      <span class="neo-pulse-ring" style="position:absolute;inset:0;border-radius:9999px;background:rgba(255,212,0,0.45);"></span>
      <span style="position:relative;width:14px;height:14px;border-radius:9999px;background:#FFD400;border:3px solid #080808;box-shadow:0 0 12px rgba(255,212,0,0.9);"></span>
    </div>
  `,
  className: 'neo-pickup-marker',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const destinationIcon = new L.DivIcon({
  html: `
    <div style="position:relative;width:26px;height:26px;display:flex;align-items:center;justify-content:center;">
      <span style="width:14px;height:14px;border-radius:3px;background:#FFFFFF;border:3px solid #080808;box-shadow:0 0 14px rgba(255,255,255,0.65);"></span>
    </div>
  `,
  className: 'neo-dest-marker',
  iconSize: [26, 26],
  iconAnchor: [13, 13],
});

const userLocationIcon = new L.DivIcon({
  html: `
    <div style="position:relative;width:22px;height:22px;display:flex;align-items:center;justify-content:center;">
      <span class="neo-pulse-ring" style="position:absolute;inset:0;border-radius:9999px;background:rgba(255,212,0,0.35);"></span>
      <span style="position:relative;width:10px;height:10px;border-radius:9999px;background:#FFD400;border:2px solid #FFFFFF;"></span>
    </div>
  `,
  className: 'neo-user-marker',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function createDriverIcon(heading = 0) {
  return new L.DivIcon({
    html: `
      <div style="width:38px;height:38px;display:flex;align-items:center;justify-content:center;transform:rotate(${heading}deg);transition:transform 0.4s ease;">
        <div style="position:relative;width:32px;height:32px;border-radius:9999px;background:rgba(8,8,8,0.92);border:1.5px solid #FFD400;box-shadow:0 0 18px rgba(255,212,0,0.55);display:flex;align-items:center;justify-content:center;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L17 19L12 15.5L7 19L12 2Z" fill="#FFD400"/>
          </svg>
        </div>
      </div>
    `,
    className: 'neo-driver-marker',
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });
}

function MapController({ positions, userLocation, recenterTrigger }) {
  const map = useMap();

  useEffect(() => {
    if (positions.length > 1) {
      map.fitBounds(positions, { padding: [70, 70], maxZoom: 15, animate: true });
    } else if (positions.length === 1) {
      map.flyTo(positions[0], 14, { duration: 0.9 });
    }
  }, [positions, map]);

  useEffect(() => {
    if (recenterTrigger > 0 && userLocation?.latitude != null) {
      map.flyTo([userLocation.latitude, userLocation.longitude], 15, { duration: 0.8 });
    }
  }, [recenterTrigger, userLocation, map]);

  return null;
}

function MapControlsOverlay({ onLocate, locating }) {
  const map = useMap();

  return (
    <div className="absolute right-4 top-20 sm:top-24 z-[450] flex flex-col gap-2">
      <div className="neo-glass rounded-xl overflow-hidden flex flex-col shadow-2xl">
        <button
          type="button"
          onClick={() => map.zoomIn()}
          aria-label="Zoom in"
          className="w-10 h-10 flex items-center justify-center text-white hover:text-[#FFD400] hover:bg-[#171717] transition border-b border-[#252525]"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => map.zoomOut()}
          aria-label="Zoom out"
          className="w-10 h-10 flex items-center justify-center text-white hover:text-[#FFD400] hover:bg-[#171717] transition"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>

      {onLocate && (
        <button
          type="button"
          onClick={onLocate}
          disabled={locating}
          title="Center on current location"
          aria-label="Center on current location"
          className="neo-glass w-10 h-10 rounded-xl flex items-center justify-center text-[#FFD400] hover:bg-[#FFD400] hover:text-[#080808] transition shadow-2xl disabled:opacity-60"
        >
          <Crosshair className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} />
        </button>
      )}
    </div>
  );
}

function LiveMap({
  pickup,
  destination,
  driverLocation,
  route,
  userLocation,
  onLocateMe,
  locating,
  etaMinutes,
  distanceKm,
  statusLabel,
}) {
  const [recenterTrigger, setRecenterTrigger] = useState(0);
  const prevDriverRef = useRef(null);
  const [heading, setHeading] = useState(0);

  const decodedRoute = useMemo(() => {
    if (!route) return [];
    try {
      return polylineDecoder.decode(route);
    } catch (error) {
      console.error('Failed to decode route:', error);
      return [];
    }
  }, [route]);

  useEffect(() => {
    if (
      driverLocation?.latitude != null &&
      prevDriverRef.current?.latitude != null &&
      (driverLocation.latitude !== prevDriverRef.current.latitude ||
        driverLocation.longitude !== prevDriverRef.current.longitude)
    ) {
      const dLat = driverLocation.latitude - prevDriverRef.current.latitude;
      const dLng = driverLocation.longitude - prevDriverRef.current.longitude;
      const angle = (Math.atan2(dLng, dLat) * 180) / Math.PI;
      setHeading(angle);
    }
    prevDriverRef.current = driverLocation;
  }, [driverLocation]);

  const driverIcon = useMemo(() => createDriverIcon(heading), [heading]);

  const markerPositions = useMemo(() => {
    const pts = [];
    if (pickup?.latitude != null && pickup?.longitude != null) {
      pts.push([pickup.latitude, pickup.longitude]);
    }
    if (destination?.latitude != null && destination?.longitude != null) {
      pts.push([destination.latitude, destination.longitude]);
    }
    if (driverLocation?.latitude != null && driverLocation?.longitude != null) {
      pts.push([driverLocation.latitude, driverLocation.longitude]);
    }
    if (pts.length === 0 && userLocation?.latitude != null) {
      pts.push([userLocation.latitude, userLocation.longitude]);
    }
    return pts;
  }, [pickup, destination, driverLocation, userLocation]);

  const initialCenter = useMemo(() => {
    if (pickup?.latitude != null) return [pickup.latitude, pickup.longitude];
    if (userLocation?.latitude != null) return [userLocation.latitude, userLocation.longitude];
    return [28.6139, 77.209];
  }, [pickup, userLocation]);

  const handleLocateClick = () => {
    setRecenterTrigger((n) => n + 1);
    if (onLocateMe) onLocateMe();
  };

  return (
    <div className="h-full w-full relative bg-[#080808]">
      {/* Telemetry HUD */}
      {(etaMinutes || distanceKm || statusLabel) && (
        <div className="absolute top-20 sm:top-24 left-4 lg:left-[440px] z-[450] pointer-events-none">
          <div className="neo-glass rounded-xl px-3.5 py-2 flex items-center gap-4 shadow-2xl border border-[#252525]">
            {statusLabel && (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#FFD400] animate-pulse" />
                <span className="text-[11px] font-display font-semibold uppercase tracking-[0.14em] text-white">
                  {statusLabel}
                </span>
              </div>
            )}
            {distanceKm != null && (
              <div className="flex items-center gap-1.5 text-xs text-[#929292]">
                <Route className="w-3.5 h-3.5 text-[#FFD400]" />
                <span className="font-semibold text-white">{Number(distanceKm).toFixed(1)}</span> km
              </div>
            )}
            {etaMinutes != null && (
              <div className="flex items-center gap-1.5 text-xs text-[#929292]">
                <Clock className="w-3.5 h-3.5 text-[#FFD400]" />
                <span className="font-semibold text-white">{Math.ceil(Number(etaMinutes))}</span> min
              </div>
            )}
          </div>
        </div>
      )}

      <MapContainer
        center={initialCenter}
        zoom={13}
        zoomControl={false}
        style={{ height: '100%', width: '100%', zIndex: 0 }}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />

        <MapController
          positions={markerPositions}
          userLocation={userLocation}
          recenterTrigger={recenterTrigger}
        />
        <MapControlsOverlay onLocate={handleLocateClick} locating={locating} />

        {userLocation?.latitude != null && !pickup && (
          <Marker
            position={[userLocation.latitude, userLocation.longitude]}
            icon={userLocationIcon}
          />
        )}

        {pickup?.latitude != null && (
          <Marker position={[pickup.latitude, pickup.longitude]} icon={pickupIcon} />
        )}

        {destination?.latitude != null && (
          <Marker position={[destination.latitude, destination.longitude]} icon={destinationIcon} />
        )}

        {driverLocation?.latitude != null && (
          <Marker
            position={[driverLocation.latitude, driverLocation.longitude]}
            icon={driverIcon}
          />
        )}

        {decodedRoute.length > 0 && (
          <>
            <Polyline
              positions={decodedRoute}
              color="#FFD400"
              weight={10}
              opacity={0.2}
            />
            <Polyline
              positions={decodedRoute}
              color="#FFD400"
              weight={4}
              opacity={0.95}
            />
          </>
        )}
      </MapContainer>
    </div>
  );
}

export default LiveMap;

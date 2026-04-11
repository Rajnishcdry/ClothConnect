import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix broken marker icon issue in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// This component moves the map center when position changes
function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], 16);
  }, [lat, lng, map]);
  return null;
}

// This component listens for clicks on the map
function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

const LocationPicker = ({ onLocationChange }) => {
  // Default position is Kathmandu, Nepal
  const [position, setPosition] = useState({ lat: 27.7172, lng: 85.3240 });
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  // Convert lat/lng to readable address using free OpenStreetMap Nominatim API
  const getAddressFromCoords = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      const readableAddress = data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      setAddress(readableAddress);

      // Send data back to parent (PostDonation.js)
      onLocationChange({
        lat,
        lng,
        address: readableAddress,
      });
    } catch (error) {
      console.error('Address lookup error:', error);
      const fallback = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      setAddress(fallback);
      onLocationChange({ lat, lng, address: fallback });
    }
  };

  // When donor clicks on map, update marker
  const handleLocationSelect = (lat, lng) => {
    setPosition({ lat, lng });
    getAddressFromCoords(lat, lng);
  };

  // Auto-detect donor GPS location
  const detectLiveLocation = () => {
    if (!navigator.geolocation) {
      alert('Your browser does not support location detection. Please click on the map instead.');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setPosition({ lat, lng });
        getAddressFromCoords(lat, lng);
        setLoading(false);
      },
      (error) => {
        console.error('GPS error:', error);
        alert('Could not detect your location. Please click on the map to select your pickup location.');
        setLoading(false);
      },
      { timeout: 10000 }
    );
  };

  // Try to detect location when component first loads
  useEffect(() => {
    // Small delay so map renders first before we try GPS
    const timer = setTimeout(() => {
      setMapReady(true);
      detectLiveLocation();
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full">

      {/* Detect Live Location Button */}
      <button
        type="button"
        onClick={detectLiveLocation}
        disabled={loading}
        className="mb-3 flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-60 text-sm font-medium transition-colors"
      >
        {loading ? (
          <>
            {/* Spinner */}
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Detecting your location...
          </>
        ) : (
          <>📍 Use My Live Location</>
        )}
      </button>

      {/* Map Container */}
      <div
        className="rounded-xl overflow-hidden border-2 border-gray-300"
        style={{ height: '320px', width: '100%' }}
      >
        {mapReady && (
          <MapContainer
            center={[position.lat, position.lng]}
            zoom={14}
            style={{ height: '100%', width: '100%' }}
          >
            {/* Free OpenStreetMap tiles - no API key needed */}
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />

            {/* Recenter map when GPS position changes */}
            <RecenterMap lat={position.lat} lng={position.lng} />

            {/* Listen for map clicks */}
            <MapClickHandler onLocationSelect={handleLocationSelect} />

            {/* Show pin marker at selected position */}
            <Marker position={[position.lat, position.lng]} />
          </MapContainer>
        )}
      </div>

      {/* Show selected address below map */}
      {address && (
        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-xs text-gray-500 font-medium mb-1">📍 Selected Pickup Location:</p>
          <p className="text-sm text-gray-800">{address}</p>
        </div>
      )}

      <p className="text-xs text-gray-400 mt-2">
        💡 Tip: Click anywhere on the map to move the pin to your exact pickup location
      </p>
    </div>
  );
};

export default LocationPicker;
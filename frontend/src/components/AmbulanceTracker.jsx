
import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in React-Leaflet
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

// Custom Icons using DivIcon for Emoji
const ambulanceIcon = new L.DivIcon({
    className: 'custom-icon',
    html: '<div style="font-size: 30px;">🚑</div>',
    iconSize: [30, 30],
    iconAnchor: [15, 15]
});

const patientIcon = new L.DivIcon({
    className: 'custom-icon',
    html: '<div style="font-size: 30px;">📍</div>',
    iconSize: [30, 30],
    iconAnchor: [15, 15]
});

// Component to handle map view updates
function MapUpdater({ position }) {
    const map = useMap();
    useEffect(() => {
        map.setView(position, map.getZoom());
    }, [position, map]);
    return null;
}

export default function AmbulanceTracker({ onClose }) {
    const [userLocation, setUserLocation] = useState(null);
    const [ambulanceLocation, setAmbulanceLocation] = useState(null);
    const [status, setStatus] = useState("Locating...");
    const [eta, setEta] = useState(null);

    // Simulation state
    const requestRef = useRef();

    useEffect(() => {
        // 1. Get User Location
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    const userPos = [latitude, longitude];
                    setUserLocation(userPos);

                    // 2. Spawn Ambulance nearby (random offset)
                    // Offset by ~0.01 degrees (approx 1km)
                    const latOffset = (Math.random() - 0.5) * 0.02;
                    const lngOffset = (Math.random() - 0.5) * 0.02;
                    const startPos = [latitude + latOffset, longitude + lngOffset];

                    setAmbulanceLocation(startPos);
                    setStatus("Dispatching Ambulance...");
                },
                (error) => {
                    console.error("Error getting location:", error);
                    // Fallback to a default location (e.g., New York)
                    const fallback = [40.7128, -74.0060];
                    setUserLocation(fallback);
                    setAmbulanceLocation([40.7228, -74.0160]);
                    setStatus("Using default location (Simulated)");
                }
            );
        } else {
            // Fallback
            const fallback = [40.7128, -74.0060];
            setUserLocation(fallback);
            setAmbulanceLocation([40.7228, -74.0160]);
            setStatus("Geolocation not supported");
        }
    }, []);

    // Animation Loop
    useEffect(() => {
        if (!userLocation || !ambulanceLocation) return;

        setStatus("Ambulance En Route");

        const interval = setInterval(() => {
            setAmbulanceLocation(prev => {
                const [lat1, lng1] = prev;
                const [lat2, lng2] = userLocation;

                const dLat = lat2 - lat1;
                const dLng = lng2 - lng1;
                const distance = Math.sqrt(dLat * dLat + dLng * dLng);

                // Stop if close enough
                if (distance < 0.0001) {
                    setStatus("Ambulance Arrived!");
                    setEta("0 min");
                    clearInterval(interval);
                    return userLocation;
                }

                const speed = 0.0001; // Movement per tick
                const ratio = speed / distance;

                const newLat = lat1 + dLat * ratio;
                const newLng = lng1 + dLng * ratio;

                // Update ETA
                const distanceInKm = distance * 111;
                const timeInHours = distanceInKm / 40; // 40km/h average in city
                const timeInMin = Math.ceil(timeInHours * 60);
                setEta(`${timeInMin} min`);

                return [newLat, newLng];
            });
        }, 100); // Update every 100ms

        return () => clearInterval(interval);
    }, [userLocation]); // Run once when userLocation is set


    if (!userLocation || !ambulanceLocation) {
        return (
            <div className="flex flex-col items-center justify-center h-64 bg-slate-900 rounded-xl text-white animate-pulse">
                <div className="text-4xl mb-4">🛰️</div>
                <p>Triangulating location for emergency dispatch...</p>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
            <style>{`
                .custom-icon {
                    background: transparent !important;
                    border: none !important;
                }
            `}</style>
            <div className="relative w-[95vw] max-w-[1800px] h-[85vh] landscape:h-[75vh] bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-red-500/50 flex flex-col ring-1 ring-white/10">

                {/* Header */}
                <div className="bg-red-600 text-white p-4 flex justify-between items-center shadow-lg z-10">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-full animate-pulse">🚨</div>
                        <div>
                            <h2 className="text-lg font-bold">EMERGENCY DISPATCH</h2>
                            <p className="text-xs opacity-90">{status} • ETA: {eta}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="bg-white/20 hover:bg-white/30 p-2 rounded-lg text-sm font-bold transition-all"
                    >
                        Close Monitor
                    </button>
                </div>

                {/* Map */}
                <div className="flex-1 relative">
                    <MapContainer
                        center={userLocation}
                        zoom={15}
                        style={{ height: '100%', width: '100%' }}
                        zoomControl={false}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        {/* User Marker */}
                        <Marker position={userLocation} icon={patientIcon}>
                            <Popup>
                                <div className="text-center font-bold">
                                    You are here<br />
                                    <span className="text-xs text-slate-500">Waiting for assistance</span>
                                </div>
                            </Popup>
                        </Marker>

                        {/* Ambulance Marker */}
                        <Marker position={ambulanceLocation} icon={ambulanceIcon}>
                            <Popup>
                                <div className="text-center font-bold">
                                    Ambulance Unit #42<br />
                                    <span className="text-xs text-red-500 font-bold">{status}</span>
                                </div>
                            </Popup>
                        </Marker>

                        <MapUpdater position={ambulanceLocation} />
                    </MapContainer>

                    {/* Overlay Info */}
                    <div className="absolute bottom-6 left-6 right-6 bg-slate-900/90 backdrop-blur p-4 rounded-xl border border-white/10 text-white z-[1000] flex justify-between items-center">
                        <div>
                            <p className="text-xs text-slate-400 uppercase tracking-wider">Destination</p>
                            <p className="font-bold">Current Location</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-slate-400 uppercase tracking-wider">Estimated Arrival</p>
                            <p className="font-bold text-xl text-emerald-400">{eta}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

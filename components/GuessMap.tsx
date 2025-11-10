
import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, Polyline, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { playSound } from '../utils/audio';

// Fix for default marker icon issue with webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const userIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const actualIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});


interface MapEventsProps {
    onClick: (coords: { lat: number, lng: number }) => void;
}

const MapEvents: React.FC<MapEventsProps> = ({ onClick }) => {
    useMapEvents({
        click(e) {
            playSound('pin');
            onClick(e.latlng); // Use plain latlng since noWrap is true
        },
    });
    return null;
}

const worldBounds: L.LatLngBoundsExpression = [
  [-90, -180],
  [90, 180],
];

interface MapControllerProps {
    guessMarker: { lat: number, lng: number } | null;
    actualMarker: { lat: number, lng: number } | null;
}

const MapController: React.FC<MapControllerProps> = ({ guessMarker, actualMarker }) => {
    const map = useMap();
    
    useEffect(() => {
        const timer = setTimeout(() => map.invalidateSize(), 100);
        return () => clearTimeout(timer);
    }, [map]);
    
    useEffect(() => {
        if (guessMarker && actualMarker) {
            const bounds = L.latLngBounds([
                [guessMarker.lat, guessMarker.lng],
                [actualMarker.lat, actualMarker.lng],
            ]);
            map.flyToBounds(bounds, { padding: [50, 50] });
        } else if (!guessMarker && !actualMarker) {
            map.fitBounds(worldBounds);
        }
    }, [guessMarker, actualMarker, map]);
    return null;
};

interface GuessMapProps {
    onClick: (coords: { lat: number, lng: number }) => void;
    guessMarker: { lat: number, lng: number } | null;
    actualMarker: { lat: number, lng: number } | null;
    isResultView: boolean;
    onMapReady: () => void;
}

const GuessMap: React.FC<GuessMapProps> = ({ onClick, guessMarker, actualMarker, isResultView, onMapReady }) => {
  return (
    <MapContainer 
      center={[20, 0]}
      zoom={2}
      scrollWheelZoom={true} 
      className="leaflet-container" 
      whenReady={onMapReady}
      minZoom={2}
      maxBounds={worldBounds}
      maxBoundsViscosity={1.0}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        noWrap={true}
      />
      <MapEvents onClick={onClick} />
      {guessMarker && <Marker position={guessMarker} icon={userIcon} />}
      {actualMarker && <Marker position={actualMarker} icon={actualIcon} />}
      {guessMarker && actualMarker && (
          <Polyline positions={[[guessMarker.lat, guessMarker.lng], [actualMarker.lat, actualMarker.lng]]} color="white" dashArray="5, 10" />
      )}
      <MapController guessMarker={guessMarker} actualMarker={actualMarker} />
    </MapContainer>
  );
};

export default GuessMap;

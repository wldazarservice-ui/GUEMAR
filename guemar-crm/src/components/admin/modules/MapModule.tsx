import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { useData } from '../../../context/DataContext';

// Fix default leaflet icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Custom colored icons
const createColoredIcon = (color: string) =>
  L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      width: 24px;
      height: 24px;
      border-radius: 50% 50% 50% 0;
      background: ${color};
      transform: rotate(-45deg);
      border: 2px solid #fff;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    "></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -24],
  });

const blueIcon = createColoredIcon('#3B82F6');
const orangeIcon = createColoredIcon('#F97316');
const greenIcon = createColoredIcon('#22C55E');

const formatPrice = (price: number) =>
  new Intl.NumberFormat('fr-FR').format(price) + ' FCFA';

const MapModule: React.FC = () => {
  const { properties, warehouses, vehicles } = useData();
  const [showProperties, setShowProperties] = useState(true);
  const [showWarehouses, setShowWarehouses] = useState(true);
  const [showVehicles, setShowVehicles] = useState(true);

  const activeVehicles = vehicles.filter((v: any) => v.status === 'En Mission');

  return (
    <div className="space-y-4">
      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-blue-600 font-medium">Propriétés</p>
            <p className="text-2xl font-bold text-blue-800">{properties.length}</p>
          </div>
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white text-lg">
            🏠
          </div>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-orange-600 font-medium">Entrepôts</p>
            <p className="text-2xl font-bold text-orange-800">{warehouses.length}</p>
          </div>
          <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white text-lg">
            🏭
          </div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-green-600 font-medium">Véhicules en mission</p>
            <p className="text-2xl font-bold text-green-800">{activeVehicles.length}</p>
          </div>
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white text-lg">
            🚛
          </div>
        </div>
      </div>

      {/* Filter Toggles */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-wrap gap-3">
        <button
          onClick={() => setShowProperties(!showProperties)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
            showProperties
              ? 'bg-blue-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          }`}
        >
          <span className="w-3 h-3 rounded-full" style={{ background: showProperties ? '#fff' : '#3B82F6' }} />
          Propriétés
        </button>
        <button
          onClick={() => setShowWarehouses(!showWarehouses)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
            showWarehouses
              ? 'bg-orange-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          }`}
        >
          <span className="w-3 h-3 rounded-full" style={{ background: showWarehouses ? '#fff' : '#F97316' }} />
          Entrepôts
        </button>
        <button
          onClick={() => setShowVehicles(!showVehicles)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
            showVehicles
              ? 'bg-green-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          }`}
        >
          <span className="w-3 h-3 rounded-full" style={{ background: showVehicles ? '#fff' : '#22C55E' }} />
          Véhicules
        </button>
      </div>

      {/* Map */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <MapContainer
          center={[12.6392, -8.0029]}
          zoom={12}
          className="h-[calc(100vh-320px)] w-full"
          style={{ minHeight: '400px' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Property Markers */}
          {showProperties &&
            properties
              .filter((p: any) => p.coordinates?.lat && p.coordinates?.lng)
              .map((prop: any) => (
              <Marker
                key={prop.id}
                position={[prop.coordinates.lat, prop.coordinates.lng]}
                icon={blueIcon}
              >
                <Popup>
                  <div className="min-w-[200px]">
                    <h3 className="font-bold text-sm text-gray-900 mb-1">{prop.title}</h3>
                    <p className="text-blue-600 font-semibold text-sm mb-2">{formatPrice(prop.price)}</p>
                    <div className="space-y-1 text-xs text-gray-600">
                      <p><span className="font-medium">Type:</span> {prop.type}</p>
                      <p><span className="font-medium">Statut:</span> {prop.status}</p>
                      <p><span className="font-medium">Lieu:</span> {prop.location}</p>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

          {/* Warehouse Markers */}
          {showWarehouses &&
            warehouses
              .filter((w: any) => w.coordinates?.lat && w.coordinates?.lng)
              .map((warehouse: any) => (
                <Marker
                  key={warehouse.id}
                  position={[warehouse.coordinates.lat, warehouse.coordinates.lng]}
                  icon={orangeIcon}
                >
                  <Popup>
                    <div className="min-w-[200px]">
                      <h3 className="font-bold text-sm text-gray-900 mb-1">{warehouse.name}</h3>
                      <div className="space-y-1 text-xs text-gray-600">
                        <p><span className="font-medium">Capacité:</span> {warehouse.capacity || 'N/A'}</p>
                        {warehouse.location && (
                          <p><span className="font-medium">Lieu:</span> {warehouse.location}</p>
                        )}
                        {warehouse.status && (
                          <p><span className="font-medium">Statut:</span> {warehouse.status}</p>
                        )}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}

          {/* Vehicle Markers */}
          {showVehicles &&
            activeVehicles
              .filter((v: any) => v.coordinates?.lat && v.coordinates?.lng)
              .map((vehicle: any) => (
                <Marker
                  key={vehicle.id}
                  position={[vehicle.coordinates.lat, vehicle.coordinates.lng]}
                  icon={greenIcon}
                >
                  <Popup>
                    <div className="min-w-[200px]">
                      <h3 className="font-bold text-sm text-gray-900 mb-1">{vehicle.plateNumber || vehicle.plate}</h3>
                      <div className="space-y-1 text-xs text-gray-600">
                        <p><span className="font-medium">Statut:</span> {vehicle.status}</p>
                        {vehicle.driver && (
                          <p><span className="font-medium">Chauffeur:</span> {vehicle.driver}</p>
                        )}
                        {vehicle.destination && (
                          <p><span className="font-medium">Destination:</span> {vehicle.destination}</p>
                        )}
                        {vehicle.type && (
                          <p><span className="font-medium">Type:</span> {vehicle.type}</p>
                        )}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
        </MapContainer>
      </div>

      {/* Legend */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4">
        <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Légende</p>
        <div className="flex flex-wrap gap-6 text-sm text-gray-700">
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow" />
            Propriétés immobilières
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-orange-500 border-2 border-white shadow" />
            Entrepôts
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-green-500 border-2 border-white shadow" />
            Véhicules en mission
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapModule;

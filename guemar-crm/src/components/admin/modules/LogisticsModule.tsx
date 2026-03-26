import React, { useState, useEffect } from 'react';
import { useData } from '../../../context/DataContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Truck,
  Wrench,
  CheckCircle,
  Navigation,
  Gauge,
  Calendar,
  ChevronLeft,
  Fuel,
  AlertTriangle,
  ClipboardList,
  Package,
  Calculator,
  Plus,
  X,
  MapPin,
  Clock,
  ArrowRight,
  BarChart3,
} from 'lucide-react';
import type { Vehicle, VehicleLog, Shipment } from '../../../types';

const formatAmount = (amount: number) =>
  new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';

const statusConfig: Record<string, { bg: string; text: string; dot: string }> = {
  'Disponible': { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  'En Mission': { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  'Maintenance': { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500' },
};

const typeConfig: Record<string, { bg: string; text: string }> = {
  'Camion': { bg: 'bg-slate-200', text: 'text-slate-700' },
  'Utilitaire': { bg: 'bg-amber-100', text: 'text-amber-700' },
  'Engin': { bg: 'bg-purple-100', text: 'text-purple-700' },
};

const shipmentStatusConfig: Record<string, { bg: string; text: string; dot: string }> = {
  'En préparation': { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500' },
  'En transit': { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  'Livré': { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  'Annulé': { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' },
};

const logTypeIcon: Record<string, React.ReactNode> = {
  'Carburant': <Fuel className="w-4 h-4 text-amber-500" />,
  'Maintenance': <Wrench className="w-4 h-4 text-blue-500" />,
  'Réparation': <AlertTriangle className="w-4 h-4 text-red-500" />,
  'Incident': <AlertTriangle className="w-4 h-4 text-orange-500" />,
  'Mission': <Navigation className="w-4 h-4 text-green-500" />,
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' as const },
  }),
};

type TabKey = 'flotte' | 'expeditions' | 'calculateur';

const SHIPMENTS_KEY = 'guemar_shipments';

const loadShipments = (): Shipment[] => {
  try {
    const data = localStorage.getItem(SHIPMENTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveShipments = (shipments: Shipment[]) => {
  localStorage.setItem(SHIPMENTS_KEY, JSON.stringify(shipments));
};

const generateTrackingId = (): string => {
  const year = new Date().getFullYear();
  const num = Math.floor(Math.random() * 900) + 100;
  return `EXP-${year}-${num}`;
};

const fuelConsumptionRates: Record<string, number> = {
  'Camion': 35,
  'Utilitaire': 12,
  'Engin': 25,
};

const LogisticsModule: React.FC = () => {
  const { vehicles, addVehicle, updateVehicle } = useData();
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('flotte');

  // Shipments state
  const [shipments, setShipments] = useState<Shipment[]>(loadShipments);
  const [showShipmentModal, setShowShipmentModal] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [shipmentForm, setShipmentForm] = useState({
    vehicleId: '',
    origin: '',
    destination: '',
    departureDate: '',
    estimatedArrival: '',
    cargo: '',
    weight: '',
    cost: '',
    clientId: '',
  });

  // Calculator state
  const [calcDistance, setCalcDistance] = useState('');
  const [calcVehicleType, setCalcVehicleType] = useState('Camion');
  const [calcFuelPrice, setCalcFuelPrice] = useState('950');
  const [calcSpeed, setCalcSpeed] = useState('60');
  const [calcResult, setCalcResult] = useState<{
    consumption: number;
    fuelCost: number;
    estimatedTime: number;
  } | null>(null);

  // New vehicle modal state
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [vehicleForm, setVehicleForm] = useState({
    plate: '',
    model: '',
    type: 'Camion' as 'Camion' | 'Utilitaire' | 'Engin',
    status: 'Disponible' as 'Disponible' | 'En Mission' | 'Maintenance',
    mileage: '',
  });

  const handleCreateVehicle = () => {
    if (!vehicleForm.plate.trim() || !vehicleForm.model.trim()) return;
    addVehicle({
      id: `v-${Date.now()}`,
      plate: vehicleForm.plate.trim(),
      model: vehicleForm.model.trim(),
      type: vehicleForm.type,
      status: vehicleForm.status,
      mileage: parseInt(vehicleForm.mileage) || 0,
      logs: [],
    });
    setShowVehicleModal(false);
    setVehicleForm({ plate: '', model: '', type: 'Camion', status: 'Disponible', mileage: '' });
  };

  const handleChangeVehicleStatus = (vehicle: Vehicle, newStatus: Vehicle['status']) => {
    updateVehicle({ ...vehicle, status: newStatus });
    setSelectedVehicle({ ...vehicle, status: newStatus });
  };

  useEffect(() => {
    saveShipments(shipments);
  }, [shipments]);

  const total = vehicles.length;
  const available = vehicles.filter(v => v.status === 'Disponible').length;
  const onMission = vehicles.filter(v => v.status === 'En Mission').length;
  const inMaintenance = vehicles.filter(v => v.status === 'Maintenance').length;

  const stats = [
    { label: 'Total vehicules', value: total, icon: <Truck className="w-5 h-5" />, color: 'text-slate-600', bg: 'bg-slate-100' },
    { label: 'Disponibles', value: available, icon: <CheckCircle className="w-5 h-5" />, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: 'En mission', value: onMission, icon: <Navigation className="w-5 h-5" />, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Maintenance', value: inMaintenance, icon: <Wrench className="w-5 h-5" />, color: 'text-orange-600', bg: 'bg-orange-100' },
  ];

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'flotte', label: 'Flotte', icon: <Truck className="w-4 h-4" /> },
    { key: 'expeditions', label: 'Expeditions', icon: <Package className="w-4 h-4" /> },
    { key: 'calculateur', label: 'Calculateur', icon: <Calculator className="w-4 h-4" /> },
  ];

  // --- Shipment handlers ---
  const handleCreateShipment = () => {
    const vehicle = vehicles.find(v => v.id === shipmentForm.vehicleId);
    const newShipment: Shipment = {
      id: `ship-${Date.now()}`,
      trackingId: generateTrackingId(),
      vehicleId: shipmentForm.vehicleId,
      driverId: vehicle?.driverId || '',
      origin: shipmentForm.origin,
      destination: shipmentForm.destination,
      status: 'En préparation',
      departureDate: shipmentForm.departureDate,
      estimatedArrival: shipmentForm.estimatedArrival,
      cargo: shipmentForm.cargo,
      weight: parseFloat(shipmentForm.weight) || 0,
      cost: parseFloat(shipmentForm.cost) || 0,
      clientId: shipmentForm.clientId || undefined,
      trackingHistory: [
        {
          date: new Date().toISOString().split('T')[0],
          status: 'En préparation',
          location: shipmentForm.origin,
        },
      ],
    };
    setShipments(prev => [newShipment, ...prev]);
    setShowShipmentModal(false);
    setShipmentForm({ vehicleId: '', origin: '', destination: '', departureDate: '', estimatedArrival: '', cargo: '', weight: '', cost: '', clientId: '' });
  };

  const updateShipmentStatus = (shipmentId: string, newStatus: Shipment['status']) => {
    setShipments(prev =>
      prev.map(s => {
        if (s.id !== shipmentId) return s;
        const entry = {
          date: new Date().toISOString().split('T')[0],
          status: newStatus,
          location: newStatus === 'Livré' ? s.destination : newStatus === 'Annulé' ? '-' : s.origin,
        };
        return {
          ...s,
          status: newStatus,
          actualArrival: newStatus === 'Livré' ? new Date().toISOString().split('T')[0] : s.actualArrival,
          trackingHistory: [...s.trackingHistory, entry],
        };
      })
    );
    if (selectedShipment?.id === shipmentId) {
      setSelectedShipment(prev => {
        if (!prev) return prev;
        const entry = {
          date: new Date().toISOString().split('T')[0],
          status: newStatus,
          location: newStatus === 'Livré' ? prev.destination : newStatus === 'Annulé' ? '-' : prev.origin,
        };
        return {
          ...prev,
          status: newStatus,
          actualArrival: newStatus === 'Livré' ? new Date().toISOString().split('T')[0] : prev.actualArrival,
          trackingHistory: [...prev.trackingHistory, entry],
        };
      });
    }
  };

  // --- Calculator handler ---
  const handleCalculate = () => {
    const distance = parseFloat(calcDistance);
    const fuelPrice = parseFloat(calcFuelPrice);
    const speed = parseFloat(calcSpeed);
    if (!distance || !fuelPrice || !speed) return;

    const rate = fuelConsumptionRates[calcVehicleType] || 35;
    const consumption = (distance / 100) * rate;
    const fuelCost = consumption * fuelPrice;
    const estimatedTime = distance / speed;

    setCalcResult({ consumption, fuelCost, estimatedTime });
  };

  const getVehiclePlate = (vehicleId: string) => {
    const v = vehicles.find(vh => vh.id === vehicleId);
    return v ? v.plate : 'N/A';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <div className="p-2 bg-amber-100 rounded-xl">
          <Truck className="w-6 h-6 text-amber-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Logistique</h2>
          <p className="text-sm text-slate-500">Gestion de la flotte de vehicules</p>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            custom={i}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100"
          >
            <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center ${stat.color} mb-3`}>
              {stat.icon}
            </div>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-sm text-slate-500">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => { setActiveTab(tab.key); setSelectedVehicle(null); setSelectedShipment(null); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {/* ===== FLOTTE TAB ===== */}
        {activeTab === 'flotte' && (
          selectedVehicle ? (
            /* Vehicle Detail View */
            <motion.div
              key="detail"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3 }}
            >
              <button
                onClick={() => setSelectedVehicle(null)}
                className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-4 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Retour a la flotte
              </button>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">{selectedVehicle.model}</h3>
                    <p className="text-slate-500 font-mono text-lg">{selectedVehicle.plate}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${typeConfig[selectedVehicle.type]?.bg || 'bg-slate-100'} ${typeConfig[selectedVehicle.type]?.text || 'text-slate-700'}`}>
                      {selectedVehicle.type}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium inline-flex items-center gap-1.5 ${statusConfig[selectedVehicle.status]?.bg} ${statusConfig[selectedVehicle.status]?.text}`}>
                      <span className={`w-2 h-2 rounded-full ${statusConfig[selectedVehicle.status]?.dot}`} />
                      {selectedVehicle.status}
                    </span>
                  </div>
                </div>
                {/* Status change buttons */}
                <div className="flex items-center gap-2 mt-4">
                  <span className="text-sm text-slate-500 mr-2">Changer statut:</span>
                  {(['Disponible', 'En Mission', 'Maintenance'] as const).map(status => (
                    <button
                      key={status}
                      disabled={selectedVehicle.status === status}
                      onClick={() => handleChangeVehicleStatus(selectedVehicle, status)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedVehicle.status === status
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          : `${statusConfig[status]?.bg} ${statusConfig[status]?.text} hover:opacity-80 cursor-pointer`
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  <div className="bg-slate-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                      <Gauge className="w-4 h-4" /> Kilometrage
                    </div>
                    <p className="font-semibold text-slate-800">{new Intl.NumberFormat('fr-FR').format(selectedVehicle.mileage)} km</p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                      <Calendar className="w-4 h-4" /> Derniere maintenance
                    </div>
                    <p className="font-semibold text-slate-800">{selectedVehicle.lastMaintenance || 'N/A'}</p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                      <Calendar className="w-4 h-4" /> Date d'achat
                    </div>
                    <p className="font-semibold text-slate-800">{selectedVehicle.purchaseDate || 'N/A'}</p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                      <ClipboardList className="w-4 h-4" /> Total logs
                    </div>
                    <p className="font-semibold text-slate-800">{selectedVehicle.logs.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-4 border-b border-slate-100">
                  <h4 className="text-lg font-semibold text-slate-800">Historique des operations</h4>
                </div>
                {selectedVehicle.logs.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    <ClipboardList className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p>Aucun log enregistre pour ce vehicule</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-slate-50 text-left">
                          <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Date</th>
                          <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Type</th>
                          <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Description</th>
                          <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Cout</th>
                          <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Km</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedVehicle.logs.map((log: VehicleLog) => (
                          <motion.tr
                            key={log.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="hover:bg-slate-50 transition-colors"
                          >
                            <td className="px-4 py-3 text-sm text-slate-600">{log.date}</td>
                            <td className="px-4 py-3">
                              <span className="flex items-center gap-2 text-sm">
                                {logTypeIcon[log.type] || <ClipboardList className="w-4 h-4 text-slate-400" />}
                                {log.type}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-700">{log.description}</td>
                            <td className="px-4 py-3 text-sm font-medium text-slate-800">{formatAmount(log.cost)}</td>
                            <td className="px-4 py-3 text-sm text-slate-600">{new Intl.NumberFormat('fr-FR').format(log.mileageAtLog)} km</td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            /* Fleet Grid */
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex justify-end mb-4">
                <button
                  onClick={() => setShowVehicleModal(true)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-medium hover:bg-amber-600 transition-colors shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  Nouveau vehicule
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {vehicles.map((vehicle, i) => (
                <motion.div
                  key={vehicle.id}
                  custom={i}
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedVehicle(vehicle)}
                  className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 cursor-pointer hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-slate-800 text-lg">{vehicle.model}</h3>
                      <p className="text-slate-500 font-mono text-sm">{vehicle.plate}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${typeConfig[vehicle.type]?.bg || 'bg-slate-100'} ${typeConfig[vehicle.type]?.text || 'text-slate-700'}`}>
                      {vehicle.type}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5 ${statusConfig[vehicle.status]?.bg} ${statusConfig[vehicle.status]?.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusConfig[vehicle.status]?.dot}`} />
                      {vehicle.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-2">
                        <Gauge className="w-4 h-4 text-slate-400" /> Kilometrage
                      </span>
                      <span className="font-medium text-slate-800">{new Intl.NumberFormat('fr-FR').format(vehicle.mileage)} km</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-2">
                        <Wrench className="w-4 h-4 text-slate-400" /> Derniere maint.
                      </span>
                      <span className="font-medium text-slate-800">{vehicle.lastMaintenance || 'N/A'}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
              </div>
            </motion.div>
          )
        )}

        {/* ===== EXPEDITIONS TAB ===== */}
        {activeTab === 'expeditions' && (
          <motion.div
            key="expeditions"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {selectedShipment ? (
              /* Shipment Detail */
              <div>
                <button
                  onClick={() => setSelectedShipment(null)}
                  className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-4 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Retour aux expeditions
                </button>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 font-mono">{selectedShipment.trackingId}</h3>
                      <p className="text-slate-500">{selectedShipment.cargo}</p>
                    </div>
                    <span className={`px-3 py-1.5 rounded-full text-sm font-medium inline-flex items-center gap-1.5 ${shipmentStatusConfig[selectedShipment.status]?.bg} ${shipmentStatusConfig[selectedShipment.status]?.text}`}>
                      <span className={`w-2 h-2 rounded-full ${shipmentStatusConfig[selectedShipment.status]?.dot}`} />
                      {selectedShipment.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-xs text-slate-500 mb-1">Origine</p>
                      <p className="font-semibold text-slate-800 text-sm">{selectedShipment.origin}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-xs text-slate-500 mb-1">Destination</p>
                      <p className="font-semibold text-slate-800 text-sm">{selectedShipment.destination}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-xs text-slate-500 mb-1">Vehicule</p>
                      <p className="font-semibold text-slate-800 text-sm font-mono">{getVehiclePlate(selectedShipment.vehicleId)}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-xs text-slate-500 mb-1">Poids / Cout</p>
                      <p className="font-semibold text-slate-800 text-sm">{selectedShipment.weight} kg / {formatAmount(selectedShipment.cost)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-xs text-slate-500 mb-1">Depart</p>
                      <p className="font-semibold text-slate-800 text-sm">{selectedShipment.departureDate}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                      <p className="text-xs text-slate-500 mb-1">Arrivee estimee</p>
                      <p className="font-semibold text-slate-800 text-sm">{selectedShipment.estimatedArrival}</p>
                    </div>
                    {selectedShipment.actualArrival && (
                      <div className="bg-emerald-50 rounded-xl p-3">
                        <p className="text-xs text-emerald-600 mb-1">Arrivee reelle</p>
                        <p className="font-semibold text-emerald-800 text-sm">{selectedShipment.actualArrival}</p>
                      </div>
                    )}
                  </div>

                  {/* Status update buttons */}
                  {selectedShipment.status !== 'Livré' && selectedShipment.status !== 'Annulé' && (
                    <div className="flex flex-wrap gap-2">
                      {selectedShipment.status === 'En préparation' && (
                        <button
                          onClick={() => updateShipmentStatus(selectedShipment.id, 'En transit')}
                          className="px-4 py-2 rounded-lg bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition-colors"
                        >
                          Marquer en transit
                        </button>
                      )}
                      {(selectedShipment.status === 'En préparation' || selectedShipment.status === 'En transit') && (
                        <>
                          <button
                            onClick={() => updateShipmentStatus(selectedShipment.id, 'Livré')}
                            className="px-4 py-2 rounded-lg bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-colors"
                          >
                            Marquer livre
                          </button>
                          <button
                            onClick={() => updateShipmentStatus(selectedShipment.id, 'Annulé')}
                            className="px-4 py-2 rounded-lg bg-red-100 text-red-600 text-sm font-medium hover:bg-red-200 transition-colors"
                          >
                            Annuler
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Tracking Timeline */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <h4 className="text-lg font-semibold text-slate-800 mb-4">Historique de suivi</h4>
                  <div className="space-y-0">
                    {selectedShipment.trackingHistory.map((entry, idx) => (
                      <div key={idx} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full ${idx === selectedShipment.trackingHistory.length - 1 ? 'bg-amber-500' : 'bg-slate-300'}`} />
                          {idx < selectedShipment.trackingHistory.length - 1 && (
                            <div className="w-0.5 h-10 bg-slate-200" />
                          )}
                        </div>
                        <div className="pb-6">
                          <p className="font-medium text-slate-800 text-sm">{entry.status}</p>
                          <p className="text-xs text-slate-500">{entry.date} - {entry.location}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Shipments List */
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-800">Expeditions ({shipments.length})</h3>
                  <button
                    onClick={() => setShowShipmentModal(true)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-white text-sm font-medium hover:bg-amber-600 transition-colors shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Nouvelle expedition
                  </button>
                </div>

                {shipments.length === 0 ? (
                  <div className="bg-white rounded-2xl p-12 shadow-sm border border-slate-100 text-center">
                    <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">Aucune expedition enregistree</p>
                    <p className="text-sm text-slate-400 mt-1">Cliquez sur "Nouvelle expedition" pour commencer</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {shipments.map((shipment, i) => (
                      <motion.div
                        key={shipment.id}
                        custom={i}
                        variants={cardVariants}
                        initial="hidden"
                        animate="visible"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedShipment(shipment)}
                        className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 cursor-pointer hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <p className="font-bold text-slate-800 font-mono text-sm">{shipment.trackingId}</p>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5 ${shipmentStatusConfig[shipment.status]?.bg} ${shipmentStatusConfig[shipment.status]?.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${shipmentStatusConfig[shipment.status]?.dot}`} />
                            {shipment.status}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span className="truncate">{shipment.origin}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span className="truncate">{shipment.destination}</span>
                        </div>

                        <div className="space-y-1.5 text-sm">
                          <div className="flex items-center justify-between text-slate-600">
                            <span>Vehicule</span>
                            <span className="font-mono font-medium text-slate-800">{getVehiclePlate(shipment.vehicleId)}</span>
                          </div>
                          <div className="flex items-center justify-between text-slate-600">
                            <span>Depart</span>
                            <span className="font-medium text-slate-800">{shipment.departureDate}</span>
                          </div>
                          <div className="flex items-center justify-between text-slate-600">
                            <span>Arrivee est.</span>
                            <span className="font-medium text-slate-800">{shipment.estimatedArrival}</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* New Shipment Modal */}
            <AnimatePresence>
              {showShipmentModal && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/40 z-40"
                    onClick={() => setShowShipmentModal(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                  >
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                      <div className="flex items-center justify-between p-6 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-800">Nouvelle expedition</h3>
                        <button onClick={() => setShowShipmentModal(false)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400">
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="p-6 space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Vehicule</label>
                          <select
                            value={shipmentForm.vehicleId}
                            onChange={e => setShipmentForm(f => ({ ...f, vehicleId: e.target.value }))}
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                          >
                            <option value="">Selectionner un vehicule</option>
                            {vehicles.map(v => (
                              <option key={v.id} value={v.id}>{v.plate} - {v.model}</option>
                            ))}
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Origine</label>
                            <input
                              type="text"
                              value={shipmentForm.origin}
                              onChange={e => setShipmentForm(f => ({ ...f, origin: e.target.value }))}
                              placeholder="Ville de depart"
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Destination</label>
                            <input
                              type="text"
                              value={shipmentForm.destination}
                              onChange={e => setShipmentForm(f => ({ ...f, destination: e.target.value }))}
                              placeholder="Ville d'arrivee"
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Date de depart</label>
                            <input
                              type="date"
                              value={shipmentForm.departureDate}
                              onChange={e => setShipmentForm(f => ({ ...f, departureDate: e.target.value }))}
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Arrivee estimee</label>
                            <input
                              type="date"
                              value={shipmentForm.estimatedArrival}
                              onChange={e => setShipmentForm(f => ({ ...f, estimatedArrival: e.target.value }))}
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Description du cargo</label>
                          <input
                            type="text"
                            value={shipmentForm.cargo}
                            onChange={e => setShipmentForm(f => ({ ...f, cargo: e.target.value }))}
                            placeholder="Ex: Materiaux de construction"
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Poids (kg)</label>
                            <input
                              type="number"
                              value={shipmentForm.weight}
                              onChange={e => setShipmentForm(f => ({ ...f, weight: e.target.value }))}
                              placeholder="0"
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Cout (FCFA)</label>
                            <input
                              type="number"
                              value={shipmentForm.cost}
                              onChange={e => setShipmentForm(f => ({ ...f, cost: e.target.value }))}
                              placeholder="0"
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Client (optionnel)</label>
                          <input
                            type="text"
                            value={shipmentForm.clientId}
                            onChange={e => setShipmentForm(f => ({ ...f, clientId: e.target.value }))}
                            placeholder="Nom du client"
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                          />
                        </div>
                      </div>
                      <div className="p-6 border-t border-slate-100 flex justify-end gap-3">
                        <button
                          onClick={() => setShowShipmentModal(false)}
                          className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                        >
                          Annuler
                        </button>
                        <button
                          onClick={handleCreateShipment}
                          disabled={!shipmentForm.vehicleId || !shipmentForm.origin || !shipmentForm.destination}
                          className="px-4 py-2.5 rounded-xl bg-amber-500 text-white text-sm font-medium hover:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Creer l'expedition
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ===== CALCULATEUR TAB ===== */}
        {activeTab === 'calculateur' && (
          <motion.div
            key="calculateur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Input Card */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Fuel className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Calculateur de carburant</h3>
                    <p className="text-sm text-slate-500">Estimez vos couts de transport</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Distance (km)</label>
                    <input
                      type="number"
                      value={calcDistance}
                      onChange={e => setCalcDistance(e.target.value)}
                      placeholder="Ex: 600"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Type de vehicule</label>
                    <select
                      value={calcVehicleType}
                      onChange={e => setCalcVehicleType(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                    >
                      <option value="Camion">Camion (35 L/100km)</option>
                      <option value="Utilitaire">Utilitaire (12 L/100km)</option>
                      <option value="Engin">Engin (25 L/100km)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Prix du carburant (FCFA/L)</label>
                    <input
                      type="number"
                      value={calcFuelPrice}
                      onChange={e => setCalcFuelPrice(e.target.value)}
                      placeholder="950"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Vitesse moyenne (km/h)</label>
                    <input
                      type="number"
                      value={calcSpeed}
                      onChange={e => setCalcSpeed(e.target.value)}
                      placeholder="60"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                    />
                  </div>
                  <button
                    onClick={handleCalculate}
                    disabled={!calcDistance}
                    className="w-full px-4 py-3 rounded-xl bg-amber-500 text-white font-medium hover:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <BarChart3 className="w-4 h-4" />
                    Calculer
                  </button>
                </div>
              </div>

              {/* Results Card */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h3 className="font-bold text-slate-800 mb-6">Resultats</h3>
                {calcResult ? (
                  <div className="space-y-4">
                    <div className="bg-amber-50 rounded-xl p-5 border border-amber-100">
                      <div className="flex items-center gap-3 mb-2">
                        <Fuel className="w-5 h-5 text-amber-600" />
                        <p className="text-sm font-medium text-amber-800">Consommation estimee</p>
                      </div>
                      <p className="text-3xl font-bold text-amber-700">{calcResult.consumption.toFixed(1)} L</p>
                      <p className="text-xs text-amber-600 mt-1">
                        {fuelConsumptionRates[calcVehicleType]} L/100km x {calcDistance} km
                      </p>
                    </div>

                    <div className="bg-emerald-50 rounded-xl p-5 border border-emerald-100">
                      <div className="flex items-center gap-3 mb-2">
                        <BarChart3 className="w-5 h-5 text-emerald-600" />
                        <p className="text-sm font-medium text-emerald-800">Cout du carburant</p>
                      </div>
                      <p className="text-3xl font-bold text-emerald-700">{formatAmount(Math.round(calcResult.fuelCost))}</p>
                      <p className="text-xs text-emerald-600 mt-1">
                        {calcResult.consumption.toFixed(1)} L x {calcFuelPrice} FCFA/L
                      </p>
                    </div>

                    <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
                      <div className="flex items-center gap-3 mb-2">
                        <Clock className="w-5 h-5 text-blue-600" />
                        <p className="text-sm font-medium text-blue-800">Temps estime</p>
                      </div>
                      <p className="text-3xl font-bold text-blue-700">
                        {Math.floor(calcResult.estimatedTime)}h {Math.round((calcResult.estimatedTime % 1) * 60)}min
                      </p>
                      <p className="text-xs text-blue-600 mt-1">
                        {calcDistance} km a {calcSpeed} km/h
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                    <Calculator className="w-12 h-12 mb-3 opacity-50" />
                    <p>Entrez les parametres et cliquez sur "Calculer"</p>
                    <p className="text-sm mt-1">pour voir les resultats ici</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Vehicle Modal */}
      <AnimatePresence>
        {showVehicleModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40"
              onClick={() => setShowVehicleModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-800">Nouveau vehicule</h3>
                  <button onClick={() => setShowVehicleModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Plaque</label>
                    <input
                      type="text"
                      value={vehicleForm.plate}
                      onChange={e => setVehicleForm(f => ({ ...f, plate: e.target.value }))}
                      placeholder="Ex: BK-1234-ML"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Modele</label>
                    <input
                      type="text"
                      value={vehicleForm.model}
                      onChange={e => setVehicleForm(f => ({ ...f, model: e.target.value }))}
                      placeholder="Ex: Toyota Hilux"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                    <select
                      value={vehicleForm.type}
                      onChange={e => setVehicleForm(f => ({ ...f, type: e.target.value as 'Camion' | 'Utilitaire' | 'Engin' }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                    >
                      <option value="Camion">Camion</option>
                      <option value="Utilitaire">Utilitaire</option>
                      <option value="Engin">Engin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Statut</label>
                    <select
                      value={vehicleForm.status}
                      onChange={e => setVehicleForm(f => ({ ...f, status: e.target.value as 'Disponible' | 'En Mission' | 'Maintenance' }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                    >
                      <option value="Disponible">Disponible</option>
                      <option value="En Mission">En Mission</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Kilometrage</label>
                    <input
                      type="number"
                      value={vehicleForm.mileage}
                      onChange={e => setVehicleForm(f => ({ ...f, mileage: e.target.value }))}
                      placeholder="0"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                    />
                  </div>
                </div>
                <div className="p-6 border-t border-slate-100 flex justify-end gap-3">
                  <button
                    onClick={() => setShowVehicleModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleCreateVehicle}
                    disabled={!vehicleForm.plate.trim() || !vehicleForm.model.trim()}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 text-white text-sm font-medium hover:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Ajouter le vehicule
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LogisticsModule;

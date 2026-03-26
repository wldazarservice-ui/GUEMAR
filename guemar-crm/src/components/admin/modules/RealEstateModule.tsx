import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  MapPin,
  Ruler,
  Tag,
  ChevronLeft,
  Home,
  Warehouse,
  Store,
  LandPlot,
  CheckCircle,
  Key,
  Handshake,
  ShieldCheck,
  Droplets,
  Trees,
  Car,
  Wind,
  DoorOpen,
  ArrowDown,
  Calendar,
  DollarSign,
  Plus,
  X,
  Pencil,
  Trash2,
  Search,
} from 'lucide-react';
import type { Property, PropertyAmenities } from '../../../types';
import { useData } from '../../../context/DataContext';

const formatAmount = (amount: number) =>
  new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';

const statusConfig: Record<string, { bg: string; text: string; dot: string }> = {
  'Disponible': { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  'Loué': { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  'Vendu': { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500' },
  'En négociation': { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500' },
};

const typeIcon: Record<string, React.ReactNode> = {
  'Maison': <Home className="w-4 h-4" />,
  'Appartement': <Building2 className="w-4 h-4" />,
  'Terrain': <LandPlot className="w-4 h-4" />,
  'Bureau': <Building2 className="w-4 h-4" />,
  'Entrepôt': <Warehouse className="w-4 h-4" />,
  'Local Commercial': <Store className="w-4 h-4" />,
};

const amenityLabels: { key: keyof PropertyAmenities; label: string; icon: React.ReactNode }[] = [
  { key: 'garage', label: 'Garage', icon: <Car className="w-4 h-4" /> },
  { key: 'pool', label: 'Piscine', icon: <Droplets className="w-4 h-4" /> },
  { key: 'garden', label: 'Jardin', icon: <Trees className="w-4 h-4" /> },
  { key: 'security', label: 'Sécurité', icon: <ShieldCheck className="w-4 h-4" /> },
  { key: 'ac', label: 'Climatisation', icon: <Wind className="w-4 h-4" /> },
  { key: 'balcony', label: 'Balcon', icon: <DoorOpen className="w-4 h-4" /> },
  { key: 'externalRoom', label: 'Dépendance', icon: <Home className="w-4 h-4" /> },
  { key: 'externalBath', label: 'Toilette ext.', icon: <Droplets className="w-4 h-4" /> },
  { key: 'cellar', label: 'Cave', icon: <ArrowDown className="w-4 h-4" /> },
];

const historyActionColors: Record<string, string> = {
  'Création': 'bg-slate-500',
  'Modification': 'bg-blue-500',
  'Visite': 'bg-amber-500',
  'Offre': 'bg-purple-500',
  'Location': 'bg-blue-600',
  'Vente': 'bg-emerald-500',
  'Maintenance': 'bg-orange-500',
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' as const },
  }),
};

const PROPERTY_TYPES = ['Terrain', 'Maison', 'Appartement', 'Bureau', 'Entrepôt', 'Local Commercial'] as const;
const PROPERTY_STATUSES = ['Disponible', 'Loué', 'Vendu', 'En négociation'] as const;
const TRANSACTION_TYPES = ['Vente', 'Location'] as const;

const emptyForm = {
  title: '',
  price: 0,
  type: 'Terrain' as Property['type'],
  status: 'Disponible' as Property['status'],
  transactionType: 'Vente' as Property['transactionType'],
  location: '',
  area: 0,
  bedrooms: 0,
  bathrooms: 0,
  description: '',
  lat: '',
  lng: '',
  garage: false,
  pool: false,
  garden: false,
  security: false,
  ac: false,
  balcony: false,
};

const RealEstateModule: React.FC = () => {
  const { properties, addProperty, updateProperty, deleteProperty } = useData();
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const total = properties.length;
  const available = properties.filter(p => p.status === 'Disponible').length;
  const rented = properties.filter(p => p.status === 'Loué').length;
  const sold = properties.filter(p => p.status === 'Vendu').length;

  const stats = [
    { label: 'Total biens', value: total, icon: <Building2 className="w-5 h-5" />, color: 'text-slate-600', bg: 'bg-slate-100' },
    { label: 'Disponibles', value: available, icon: <CheckCircle className="w-5 h-5" />, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: 'Loués', value: rented, icon: <Key className="w-5 h-5" />, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Vendus', value: sold, icon: <Handshake className="w-5 h-5" />, color: 'text-purple-600', bg: 'bg-purple-100' },
  ];

  const filteredProperties = properties.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const openAddModal = () => {
    setEditingProperty(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (property: Property) => {
    setEditingProperty(property);
    setForm({
      title: property.title,
      price: property.price,
      type: property.type,
      status: property.status,
      transactionType: property.transactionType,
      location: property.location,
      area: property.area,
      bedrooms: property.bedrooms || 0,
      bathrooms: property.bathrooms || 0,
      description: property.description,
      lat: property.coordinates?.lat?.toString() || '',
      lng: property.coordinates?.lng?.toString() || '',
      garage: property.amenities.garage,
      pool: property.amenities.pool,
      garden: property.amenities.garden,
      security: property.amenities.security,
      ac: property.amenities.ac,
      balcony: property.amenities.balcony,
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString().split('T')[0];
    const property: Property = {
      id: editingProperty ? editingProperty.id : `prop-${Date.now()}`,
      title: form.title,
      price: form.price,
      type: form.type,
      status: form.status,
      transactionType: form.transactionType,
      location: form.location,
      area: form.area,
      bedrooms: form.bedrooms || undefined,
      bathrooms: form.bathrooms || undefined,
      description: form.description,
      images: editingProperty ? editingProperty.images : [],
      coordinates: form.lat && form.lng ? { lat: parseFloat(form.lat), lng: parseFloat(form.lng) } : undefined,
      amenities: {
        garage: form.garage,
        pool: form.pool,
        garden: form.garden,
        externalBath: false,
        externalRoom: false,
        security: form.security,
        ac: form.ac,
        balcony: form.balcony,
        cellar: false,
      },
      financials: editingProperty ? editingProperty.financials : {
        commissionRate: 5,
        managementFeeRate: 0,
        visitFee: 10000,
        applicationFee: 25000,
        currency: 'FCFA',
      },
      history: editingProperty
        ? [...editingProperty.history, { date: now, action: 'Modification' as const, note: 'Mise à jour du bien', user: 'Admin' }]
        : [{ date: now, action: 'Création' as const, note: 'Ajout du bien au portefeuille', user: 'Admin' }],
      landlord: editingProperty?.landlord,
    };

    if (editingProperty) {
      updateProperty(property);
      if (selectedProperty?.id === property.id) {
        setSelectedProperty(property);
      }
    } else {
      addProperty(property);
    }
    setShowModal(false);
    setForm(emptyForm);
    setEditingProperty(null);
  };

  const handleDelete = (id: string) => {
    deleteProperty(id);
    setDeleteConfirm(null);
    if (selectedProperty?.id === id) {
      setSelectedProperty(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-100 rounded-xl">
            <Building2 className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Immobilier</h2>
            <p className="text-sm text-slate-500">Gestion du portefeuille immobilier</p>
          </div>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors font-medium shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Ajouter un bien
        </button>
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

      {/* Search & Filter Bar */}
      {!selectedProperty && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher un bien..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
            />
          </div>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
          >
            <option value="all">Tous les statuts</option>
            {PROPERTY_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      )}

      <AnimatePresence mode="wait">
        {selectedProperty ? (
          /* Property Detail View */
          <motion.div
            key="detail"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Back button + actions */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setSelectedProperty(null)}
                className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Retour aux biens
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openEditModal(selectedProperty)}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Modifier
                </button>
                <button
                  onClick={() => setDeleteConfirm(selectedProperty.id)}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Supprimer
                </button>
              </div>
            </div>

            {/* Main Info Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">{selectedProperty.title}</h3>
                  <div className="flex items-center gap-2 text-slate-500 mt-1">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">{selectedProperty.location}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-slate-200 text-slate-700 flex items-center gap-1.5">
                    {typeIcon[selectedProperty.type]}
                    {selectedProperty.type}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium inline-flex items-center gap-1.5 ${statusConfig[selectedProperty.status]?.bg} ${statusConfig[selectedProperty.status]?.text}`}>
                    <span className={`w-2 h-2 rounded-full ${statusConfig[selectedProperty.status]?.dot}`} />
                    {selectedProperty.status}
                  </span>
                </div>
              </div>

              <div className="bg-amber-50 rounded-xl p-4 mb-6">
                <p className="text-sm text-amber-700 font-medium mb-1">
                  {selectedProperty.transactionType === 'Vente' ? 'Prix de vente' : 'Loyer mensuel'}
                </p>
                <p className="text-2xl font-bold text-amber-800">{formatAmount(selectedProperty.price)}</p>
              </div>

              <p className="text-slate-600 text-sm leading-relaxed mb-6">{selectedProperty.description}</p>

              {/* Property details grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-50 rounded-xl p-3">
                  <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                    <Ruler className="w-4 h-4" /> Superficie
                  </div>
                  <p className="font-semibold text-slate-800">{selectedProperty.area} m²</p>
                </div>
                {selectedProperty.bedrooms !== undefined && (
                  <div className="bg-slate-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                      <Home className="w-4 h-4" /> Chambres
                    </div>
                    <p className="font-semibold text-slate-800">{selectedProperty.bedrooms}</p>
                  </div>
                )}
                {selectedProperty.bathrooms !== undefined && (
                  <div className="bg-slate-50 rounded-xl p-3">
                    <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                      <Droplets className="w-4 h-4" /> Salles de bain
                    </div>
                    <p className="font-semibold text-slate-800">{selectedProperty.bathrooms}</p>
                  </div>
                )}
                <div className="bg-slate-50 rounded-xl p-3">
                  <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
                    <Tag className="w-4 h-4" /> Transaction
                  </div>
                  <p className="font-semibold text-slate-800">{selectedProperty.transactionType}</p>
                </div>
              </div>
            </div>

            {/* Amenities */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h4 className="text-lg font-semibold text-slate-800 mb-4">Commodités</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {amenityLabels.map(({ key, label, icon }) => {
                  const active = selectedProperty.amenities[key];
                  return (
                    <div
                      key={key}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                        active
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-50 text-slate-400'
                      }`}
                    >
                      {icon}
                      <span className="text-sm font-medium">{label}</span>
                      {active && <CheckCircle className="w-4 h-4 ml-auto" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Financials */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h4 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-amber-500" />
                Données financières
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-sm text-slate-500 mb-1">Commission</p>
                  <p className="font-semibold text-slate-800">{selectedProperty.financials.commissionRate}%</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-sm text-slate-500 mb-1">Frais gestion</p>
                  <p className="font-semibold text-slate-800">{selectedProperty.financials.managementFeeRate}%</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-sm text-slate-500 mb-1">Frais de visite</p>
                  <p className="font-semibold text-slate-800">{formatAmount(selectedProperty.financials.visitFee)}</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-sm text-slate-500 mb-1">Frais de dossier</p>
                  <p className="font-semibold text-slate-800">{formatAmount(selectedProperty.financials.applicationFee)}</p>
                </div>
              </div>
              {selectedProperty.landlord && (
                <div className="mt-4 p-3 bg-blue-50 rounded-xl">
                  <p className="text-sm text-blue-600 font-medium">Propriétaire: {selectedProperty.landlord.name} - {selectedProperty.landlord.phone}</p>
                </div>
              )}
            </div>

            {/* History Timeline */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h4 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-500" />
                Historique
              </h4>
              <div className="relative">
                <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-slate-200" />
                <div className="space-y-4">
                  {selectedProperty.history.map((entry, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-start gap-4 relative"
                    >
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${historyActionColors[entry.action] || 'bg-slate-500'}`}>
                        <div className="w-2 h-2 bg-white rounded-full" />
                      </div>
                      <div className="flex-1 bg-slate-50 rounded-xl p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-semibold text-slate-700">{entry.action}</span>
                          <span className="text-xs text-slate-400">{entry.date}</span>
                        </div>
                        <p className="text-sm text-slate-600">{entry.note}</p>
                        <p className="text-xs text-slate-400 mt-1">Par {entry.user}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Property Cards Grid */
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {filteredProperties.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-100">
                <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">Aucun bien trouvé</p>
                <p className="text-sm text-slate-400 mt-1">Ajoutez un bien ou modifiez vos filtres</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProperties.map((property, i) => (
                  <motion.div
                    key={property.id}
                    custom={i}
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                    className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow group"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => setSelectedProperty(property)}
                      >
                        <h3 className="font-bold text-slate-800 truncate">{property.title}</h3>
                        <div className="flex items-center gap-1.5 text-slate-500 mt-1">
                          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="text-sm truncate">{property.location}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => { e.stopPropagation(); openEditModal(property); }}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Modifier"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeleteConfirm(property.id); }}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div
                      className="cursor-pointer"
                      onClick={() => setSelectedProperty(property)}
                    >
                      {/* Type badge */}
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-200 text-slate-700 inline-flex items-center gap-1 mb-3">
                        {typeIcon[property.type]}
                        {property.type}
                      </span>

                      {/* Price */}
                      <div className="bg-amber-50 rounded-xl px-3 py-2 mb-3">
                        <p className="text-xs text-amber-600">
                          {property.transactionType === 'Vente' ? 'Prix' : 'Loyer/mois'}
                        </p>
                        <p className="text-lg font-bold text-amber-800">{formatAmount(property.price)}</p>
                      </div>

                      {/* Info row */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-1.5 text-sm text-slate-600">
                          <Ruler className="w-4 h-4 text-slate-400" />
                          <span>{property.area} m²</span>
                        </div>
                        {property.bedrooms !== undefined && (
                          <div className="flex items-center gap-1.5 text-sm text-slate-600">
                            <Home className="w-4 h-4 text-slate-400" />
                            <span>{property.bedrooms} ch.</span>
                          </div>
                        )}
                      </div>

                      {/* Status */}
                      <span className={`px-3 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5 ${statusConfig[property.status]?.bg} ${statusConfig[property.status]?.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusConfig[property.status]?.dot}`} />
                        {property.status}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl"
            >
              <h3 className="text-lg font-bold text-slate-800 mb-2">Supprimer ce bien ?</h3>
              <p className="text-sm text-slate-500 mb-6">Cette action est irréversible. Le bien sera définitivement supprimé du portefeuille.</p>
              <div className="flex items-center gap-3 justify-end">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  className="px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  Supprimer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-2xl w-full shadow-xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-slate-800">
                  {editingProperty ? 'Modifier le bien' : 'Ajouter un bien'}
                </h3>
                <button onClick={() => setShowModal(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Titre *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    placeholder="Ex: Villa Standing Badalabougou"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                  />
                </div>

                {/* Price + Type row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Prix (FCFA) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={form.price || ''}
                      onChange={e => setForm({ ...form, price: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Type *</label>
                    <select
                      value={form.type}
                      onChange={e => setForm({ ...form, type: e.target.value as Property['type'] })}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                    >
                      {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>

                {/* Status + Transaction Type */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Statut *</label>
                    <select
                      value={form.status}
                      onChange={e => setForm({ ...form, status: e.target.value as Property['status'] })}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                    >
                      {PROPERTY_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Type de transaction *</label>
                    <select
                      value={form.transactionType}
                      onChange={e => setForm({ ...form, transactionType: e.target.value as Property['transactionType'] })}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                    >
                      {TRANSACTION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>

                {/* Location + Area */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Localisation *</label>
                    <input
                      type="text"
                      required
                      value={form.location}
                      onChange={e => setForm({ ...form, location: e.target.value })}
                      placeholder="Ex: Badalabougou, Bamako"
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Superficie (m²) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={form.area || ''}
                      onChange={e => setForm({ ...form, area: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* Bedrooms + Bathrooms */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Chambres</label>
                    <input
                      type="number"
                      min={0}
                      value={form.bedrooms || ''}
                      onChange={e => setForm({ ...form, bedrooms: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Salles de bain</label>
                    <input
                      type="number"
                      min={0}
                      value={form.bathrooms || ''}
                      onChange={e => setForm({ ...form, bathrooms: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* Coordinates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Latitude</label>
                    <input
                      type="text"
                      value={form.lat}
                      onChange={e => setForm({ ...form, lat: e.target.value })}
                      placeholder="Ex: 12.6392"
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Longitude</label>
                    <input
                      type="text"
                      value={form.lng}
                      onChange={e => setForm({ ...form, lng: e.target.value })}
                      placeholder="Ex: -8.0029"
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description *</label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    placeholder="Description détaillée du bien..."
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400 resize-none"
                  />
                </div>

                {/* Amenities */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Commodités</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { key: 'garage' as const, label: 'Garage' },
                      { key: 'pool' as const, label: 'Piscine' },
                      { key: 'garden' as const, label: 'Jardin' },
                      { key: 'security' as const, label: 'Sécurité' },
                      { key: 'ac' as const, label: 'Climatisation' },
                      { key: 'balcony' as const, label: 'Balcon' },
                    ].map(({ key, label }) => (
                      <label key={key} className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
                        <input
                          type="checkbox"
                          checked={form[key]}
                          onChange={e => setForm({ ...form, [key]: e.target.checked })}
                          className="w-4 h-4 text-amber-500 rounded focus:ring-amber-300"
                        />
                        <span className="text-sm text-slate-700">{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 text-sm bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors font-medium"
                  >
                    {editingProperty ? 'Enregistrer' : 'Ajouter'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RealEstateModule;

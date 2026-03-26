import React, { useState } from 'react';
import { useData } from '../../../context/DataContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Plus, Phone, Mail, MapPin, Building2, User, Tag,
  X, ChevronLeft, MessageSquare, Calendar, Eye, Globe,
  PhoneCall, Video, Users, MoreHorizontal, Clock, StickyNote,
  Handshake, Send, Filter, Trash2
} from 'lucide-react';
import type { Client, ClientStatus, ClientType, ClientInteraction, ClientNote } from '../../../types';

const STATUS_COLORS: Record<ClientStatus, string> = {
  lead: 'bg-blue-100 text-blue-700',
  prospect: 'bg-yellow-100 text-yellow-700',
  client: 'bg-green-100 text-green-700',
  vip: 'bg-purple-100 text-purple-700',
  inactif: 'bg-gray-100 text-gray-500',
};

const STATUS_LABELS: Record<ClientStatus, string> = {
  lead: 'Lead',
  prospect: 'Prospect',
  client: 'Client',
  vip: 'VIP',
  inactif: 'Inactif',
};

const INTERACTION_ICONS: Record<ClientInteraction['type'], React.ReactNode> = {
  appel: <PhoneCall className="w-4 h-4" />,
  email: <Mail className="w-4 h-4" />,
  reunion: <Users className="w-4 h-4" />,
  visite: <Eye className="w-4 h-4" />,
  whatsapp: <MessageSquare className="w-4 h-4" />,
  autre: <MoreHorizontal className="w-4 h-4" />,
};

const INTERACTION_COLORS: Record<ClientInteraction['type'], string> = {
  appel: 'bg-blue-100 text-blue-600',
  email: 'bg-red-100 text-red-600',
  reunion: 'bg-purple-100 text-purple-600',
  visite: 'bg-green-100 text-green-600',
  whatsapp: 'bg-emerald-100 text-emerald-600',
  autre: 'bg-gray-100 text-gray-600',
};

const TAG_COLORS = [
  'bg-amber-100 text-amber-700',
  'bg-blue-100 text-blue-700',
  'bg-rose-100 text-rose-700',
  'bg-emerald-100 text-emerald-700',
  'bg-violet-100 text-violet-700',
  'bg-cyan-100 text-cyan-700',
  'bg-orange-100 text-orange-700',
];

function formatAmount(amount: number): string {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

type FilterTab = 'tous' | ClientStatus;

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'tous', label: 'Tous' },
  { key: 'lead', label: 'Lead' },
  { key: 'prospect', label: 'Prospect' },
  { key: 'client', label: 'Client' },
  { key: 'vip', label: 'VIP' },
  { key: 'inactif', label: 'Inactif' },
];

export default function ClientsModule() {
  const { clients, addClient, updateClient, deleteClient, deals } = useData();

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('tous');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [detailTab, setDetailTab] = useState<'interactions' | 'notes' | 'deals'>('interactions');

  // Add client form state
  const [newClient, setNewClient] = useState({
    name: '',
    email: '',
    phone: '',
    type: 'Particulier' as ClientType,
    company: '',
    address: '',
    city: '',
    source: '' as Client['source'] | '',
    tags: '',
  });

  // Add interaction form state
  const [newInteraction, setNewInteraction] = useState({
    type: 'appel' as ClientInteraction['type'],
    summary: '',
    nextAction: '',
    nextActionDate: '',
  });

  // Add note form state
  const [newNote, setNewNote] = useState('');

  // Filtering
  const filteredClients = clients.filter((c) => {
    const matchesSearch =
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
      (c.phone && c.phone.includes(search)) ||
      (c.company && c.company.toLowerCase().includes(search.toLowerCase()));

    const matchesFilter = activeFilter === 'tous' || c.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  const handleAddClient = () => {
    if (!newClient.name.trim()) return;

    const client: Client = {
      id: `cli-${Date.now()}`,
      name: newClient.name,
      email: newClient.email,
      phone: newClient.phone,
      type: newClient.type,
      status: 'lead',
      company: newClient.company || undefined,
      address: newClient.address || undefined,
      city: newClient.city || undefined,
      source: (newClient.source as Client['source']) || undefined,
      totalSpent: 0,
      notes: [],
      interactions: [],
      tags: newClient.tags
        ? newClient.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [],
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };

    addClient(client);
    setNewClient({
      name: '',
      email: '',
      phone: '',
      type: 'Particulier',
      company: '',
      address: '',
      city: '',
      source: '',
      tags: '',
    });
    setShowAddModal(false);
  };

  const handleAddInteraction = () => {
    if (!selectedClient || !newInteraction.summary.trim()) return;

    const interaction: ClientInteraction = {
      id: `int-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      type: newInteraction.type,
      summary: newInteraction.summary,
      author: 'Admin',
      nextAction: newInteraction.nextAction || undefined,
      nextActionDate: newInteraction.nextActionDate || undefined,
    };

    const updated: Client = {
      ...selectedClient,
      interactions: [interaction, ...selectedClient.interactions],
      updatedAt: new Date().toISOString().split('T')[0],
    };
    updateClient(updated);
    setSelectedClient(updated);
    setNewInteraction({ type: 'appel', summary: '', nextAction: '', nextActionDate: '' });
  };

  const handleAddNote = () => {
    if (!selectedClient || !newNote.trim()) return;

    const note: ClientNote = {
      id: `note-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      content: newNote,
      author: 'Admin',
    };

    const updated: Client = {
      ...selectedClient,
      notes: [note, ...selectedClient.notes],
      updatedAt: new Date().toISOString().split('T')[0],
    };
    updateClient(updated);
    setSelectedClient(updated);
    setNewNote('');
  };

  const clientDeals = selectedClient
    ? deals.filter((d) => d.clientId === selectedClient.id)
    : [];

  // ─── CLIENT DETAIL VIEW ───
  if (selectedClient) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -30 }}
        className="space-y-6"
      >
        {/* Back button + header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSelectedClient(null)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 transition"
          >
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-800">{selectedClient.name}</h2>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[selectedClient.status]}`}>
                {STATUS_LABELS[selectedClient.status]}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                {selectedClient.type}
              </span>
            </div>
            {selectedClient.company && (
              <p className="text-slate-500 mt-1 flex items-center gap-1">
                <Building2 className="w-4 h-4" /> {selectedClient.company}
              </p>
            )}
          </div>
        </div>

        {/* Info cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
            <h4 className="text-sm font-semibold text-slate-400 uppercase">Contact</h4>
            <p className="flex items-center gap-2 text-slate-700">
              <Phone className="w-4 h-4 text-amber-500" /> {selectedClient.phone || '---'}
            </p>
            <p className="flex items-center gap-2 text-slate-700">
              <Mail className="w-4 h-4 text-amber-500" /> {selectedClient.email || '---'}
            </p>
            {selectedClient.address && (
              <p className="flex items-center gap-2 text-slate-700">
                <MapPin className="w-4 h-4 text-amber-500" /> {selectedClient.address}{selectedClient.city ? `, ${selectedClient.city}` : ''}
              </p>
            )}
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
            <h4 className="text-sm font-semibold text-slate-400 uppercase">Financier</h4>
            <p className="text-2xl font-bold text-amber-600">{formatAmount(selectedClient.totalSpent)}</p>
            <p className="text-xs text-slate-400">Total depense</p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
            <h4 className="text-sm font-semibold text-slate-400 uppercase">Info</h4>
            <p className="text-sm text-slate-600">Source : <span className="font-medium">{selectedClient.source || '---'}</span></p>
            <p className="text-sm text-slate-600">Depuis : <span className="font-medium">{selectedClient.createdAt}</span></p>
            <div className="flex flex-wrap gap-1 mt-1">
              {selectedClient.tags.map((tag, i) => (
                <span
                  key={tag}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${TAG_COLORS[i % TAG_COLORS.length]}`}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-slate-200 pb-1">
          {(['interactions', 'notes', 'deals'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setDetailTab(tab)}
              className={`px-4 py-2 rounded-t-xl text-sm font-medium transition ${
                detailTab === tab
                  ? 'bg-amber-500 text-white'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {tab === 'interactions' ? 'Interactions' : tab === 'notes' ? 'Notes' : 'Deals'}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {detailTab === 'interactions' && (
            <motion.div
              key="interactions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Add interaction form */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                <h4 className="font-semibold text-slate-700 text-sm">Nouvelle interaction</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <select
                    value={newInteraction.type}
                    onChange={(e) => setNewInteraction({ ...newInteraction, type: e.target.value as ClientInteraction['type'] })}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-300"
                  >
                    <option value="appel">Appel</option>
                    <option value="email">Email</option>
                    <option value="reunion">Reunion</option>
                    <option value="visite">Visite</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="autre">Autre</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Resume..."
                    value={newInteraction.summary}
                    onChange={(e) => setNewInteraction({ ...newInteraction, summary: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                  <input
                    type="text"
                    placeholder="Prochaine action (optionnel)"
                    value={newInteraction.nextAction}
                    onChange={(e) => setNewInteraction({ ...newInteraction, nextAction: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                  <input
                    type="date"
                    value={newInteraction.nextActionDate}
                    onChange={(e) => setNewInteraction({ ...newInteraction, nextActionDate: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                </div>
                <button
                  onClick={handleAddInteraction}
                  disabled={!newInteraction.summary.trim()}
                  className="px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-medium hover:bg-amber-600 transition disabled:opacity-40 flex items-center gap-2"
                >
                  <Send className="w-4 h-4" /> Ajouter
                </button>
              </div>

              {/* Interaction timeline */}
              <div className="space-y-3">
                {selectedClient.interactions.length === 0 && (
                  <p className="text-slate-400 text-sm text-center py-8">Aucune interaction enregistree</p>
                )}
                {selectedClient.interactions.map((inter) => (
                  <motion.div
                    key={inter.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex gap-3 items-start"
                  >
                    <div className={`p-2 rounded-xl ${INTERACTION_COLORS[inter.type]}`}>
                      {INTERACTION_ICONS[inter.type]}
                    </div>
                    <div className="flex-1 bg-white rounded-2xl p-3 border border-slate-200">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-400 uppercase">{inter.type}</span>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {inter.date}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 mt-1">{inter.summary}</p>
                      {inter.nextAction && (
                        <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {inter.nextAction}
                          {inter.nextActionDate && ` - ${inter.nextActionDate}`}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {detailTab === 'notes' && (
            <motion.div
              key="notes"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Add note form */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                <h4 className="font-semibold text-slate-700 text-sm">Nouvelle note</h4>
                <textarea
                  rows={3}
                  placeholder="Ecrire une note..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 resize-none"
                />
                <button
                  onClick={handleAddNote}
                  disabled={!newNote.trim()}
                  className="px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-medium hover:bg-amber-600 transition disabled:opacity-40 flex items-center gap-2"
                >
                  <StickyNote className="w-4 h-4" /> Ajouter
                </button>
              </div>

              {/* Notes list */}
              <div className="space-y-3">
                {selectedClient.notes.length === 0 && (
                  <p className="text-slate-400 text-sm text-center py-8">Aucune note</p>
                )}
                {selectedClient.notes.map((note) => (
                  <motion.div
                    key={note.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white rounded-2xl p-4 border border-slate-200"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-slate-400">{note.author}</span>
                      <span className="text-xs text-slate-400">{note.date}</span>
                    </div>
                    <p className="text-sm text-slate-700">{note.content}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {detailTab === 'deals' && (
            <motion.div
              key="deals"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {clientDeals.length === 0 && (
                <p className="text-slate-400 text-sm text-center py-8">Aucun deal lie a ce client</p>
              )}
              {clientDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <h4 className="font-semibold text-slate-700">{deal.title}</h4>
                    <p className="text-xs text-slate-400 mt-1">{deal.service} &middot; {deal.stage}</p>
                    {deal.description && (
                      <p className="text-sm text-slate-500 mt-1">{deal.description}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-amber-600">{formatAmount(deal.value)}</p>
                    <p className="text-xs text-slate-400">{deal.probability}% probabilite</p>
                    {deal.expectedCloseDate && (
                      <p className="text-xs text-slate-400 mt-1">Cloture : {deal.expectedCloseDate}</p>
                    )}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  // ─── MAIN LIST VIEW ───
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Clients</h2>
          <p className="text-slate-500 text-sm">{clients.length} contacts au total</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-amber-500 text-white rounded-2xl font-medium hover:bg-amber-600 transition flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Nouveau client
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Rechercher par nom, email, telephone, entreprise..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
        />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {FILTER_TABS.map((tab) => {
          const count =
            tab.key === 'tous'
              ? clients.length
              : clients.filter((c) => c.status === tab.key).length;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              className={`px-4 py-2 rounded-2xl text-sm font-medium transition flex items-center gap-1.5 ${
                activeFilter === tab.key
                  ? 'bg-amber-500 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  activeFilter === tab.key ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Client cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AnimatePresence>
          {filteredClients.map((client) => {
            const lastInteraction =
              client.interactions.length > 0 ? client.interactions[0] : null;

            return (
              <motion.div
                key={client.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={() => setSelectedClient(client)}
                className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-amber-300 hover:shadow-md cursor-pointer transition group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-800 truncate">{client.name}</h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500">
                        {client.type}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${STATUS_COLORS[client.status]}`}>
                        {STATUS_LABELS[client.status]}
                      </span>
                    </div>
                    {client.company && (
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        <Building2 className="w-3 h-3" /> {client.company}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    <p className="font-bold text-amber-600 text-sm whitespace-nowrap">
                      {formatAmount(client.totalSpent)}
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Supprimer le client "${client.name}" ?`)) {
                          deleteClient(client.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  {client.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {client.phone}
                    </span>
                  )}
                  {client.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {client.email}
                    </span>
                  )}
                </div>

                {/* Tags */}
                {client.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {client.tags.map((tag, i) => (
                      <span
                        key={tag}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${TAG_COLORS[i % TAG_COLORS.length]}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Last interaction */}
                {lastInteraction && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-400">
                    <div className={`p-1 rounded-lg ${INTERACTION_COLORS[lastInteraction.type]}`}>
                      {INTERACTION_ICONS[lastInteraction.type]}
                    </div>
                    <span className="truncate flex-1">{lastInteraction.summary}</span>
                    <span className="whitespace-nowrap">{lastInteraction.date}</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredClients.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <User className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p>Aucun client trouve</p>
        </div>
      )}

      {/* ─── ADD CLIENT MODAL ─── */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-slate-800">Nouveau client</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1.5 rounded-xl hover:bg-slate-100 transition"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Nom *</label>
                  <input
                    type="text"
                    value={newClient.name}
                    onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                    placeholder="Nom complet ou raison sociale"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Email</label>
                    <input
                      type="email"
                      value={newClient.email}
                      onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                      placeholder="email@exemple.ml"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Telephone</label>
                    <input
                      type="tel"
                      value={newClient.phone}
                      onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                      placeholder="+223 XX XX XX XX"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Type</label>
                    <select
                      value={newClient.type}
                      onChange={(e) => setNewClient({ ...newClient, type: e.target.value as ClientType })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-300"
                    >
                      <option value="Particulier">Particulier</option>
                      <option value="Entreprise">Entreprise</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Entreprise</label>
                    <input
                      type="text"
                      value={newClient.company}
                      onChange={(e) => setNewClient({ ...newClient, company: e.target.value })}
                      placeholder="Nom entreprise"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Adresse</label>
                    <input
                      type="text"
                      value={newClient.address}
                      onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                      placeholder="Adresse"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Ville</label>
                    <input
                      type="text"
                      value={newClient.city}
                      onChange={(e) => setNewClient({ ...newClient, city: e.target.value })}
                      placeholder="Ville"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Source</label>
                  <select
                    value={newClient.source}
                    onChange={(e) => setNewClient({ ...newClient, source: e.target.value as Client['source'] | '' })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-300"
                  >
                    <option value="">-- Selectionner --</option>
                    <option value="site_web">Site Web</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="telephone">Telephone</option>
                    <option value="recommandation">Recommandation</option>
                    <option value="salon">Salon / Evenement</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Tags (separes par des virgules)</label>
                  <input
                    type="text"
                    value={newClient.tags}
                    onChange={(e) => setNewClient({ ...newClient, tags: e.target.value })}
                    placeholder="BTP, VIP, Urgent..."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition"
                >
                  Annuler
                </button>
                <button
                  onClick={handleAddClient}
                  disabled={!newClient.name.trim()}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-amber-500 text-white text-sm font-medium hover:bg-amber-600 transition disabled:opacity-40"
                >
                  Enregistrer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

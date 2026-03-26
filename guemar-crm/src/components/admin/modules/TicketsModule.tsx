import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Headset, Plus, Search, X, Clock, CheckCircle, AlertCircle,
  Globe, Mail, Phone, Building2, ArrowLeft, User, Send, Trash2
} from 'lucide-react';
import type { Ticket, TicketStatus, TicketPriority } from '../../../types';
import { useData } from '../../../context/DataContext';

const STATUS_TABS: { label: string; value: TicketStatus | 'Tous' }[] = [
  { label: 'Tous', value: 'Tous' },
  { label: 'Nouveau', value: 'Nouveau' },
  { label: 'En cours', value: 'En cours' },
  { label: 'Traité', value: 'Traité' },
];

const SOURCE_ICONS: Record<Ticket['source'], typeof Globe> = {
  Web: Globe,
  Email: Mail,
  'Téléphone': Phone,
  Guichet: Building2,
};

const PRIORITY_COLORS: Record<TicketPriority, { bg: string; text: string }> = {
  Basse: { bg: 'bg-slate-100', text: 'text-slate-600' },
  Moyenne: { bg: 'bg-amber-100', text: 'text-amber-700' },
  Haute: { bg: 'bg-red-100', text: 'text-red-700' },
};

const STATUS_COLORS: Record<TicketStatus, { bg: string; text: string }> = {
  Nouveau: { bg: 'bg-blue-100', text: 'text-blue-700' },
  'En cours': { bg: 'bg-amber-100', text: 'text-amber-700' },
  'Traité': { bg: 'bg-green-100', text: 'text-green-700' },
};

export default function TicketsModule() {
  const { tickets, addTicket, updateTicket, deleteTicket } = useData();
  const [activeTab, setActiveTab] = useState<TicketStatus | 'Tous'>('Tous');
  const [search, setSearch] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Stats
  const stats = {
    total: tickets.length,
    nouveau: tickets.filter(t => t.status === 'Nouveau').length,
    enCours: tickets.filter(t => t.status === 'En cours').length,
    traite: tickets.filter(t => t.status === 'Traité').length,
  };

  // Filtered tickets
  const filtered = tickets.filter(t => {
    if (activeTab !== 'Tous' && t.status !== activeTab) return false;
    if (search) {
      const q = search.toLowerCase();
      return t.clientName.toLowerCase().includes(q) ||
        t.service.toLowerCase().includes(q) ||
        t.message.toLowerCase().includes(q) ||
        t.contact.toLowerCase().includes(q);
    }
    return true;
  });

  const handleCreateTicket = (ticket: Omit<Ticket, 'id' | 'date'>) => {
    const newTicket: Ticket = {
      ...ticket,
      id: `TK-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    addTicket(newTicket);
    setShowForm(false);
  };

  const handleUpdateTicket = (updated: Ticket) => {
    updateTicket(updated);
    setSelectedTicket(updated);
  };

  const handleDeleteTicket = (id: string) => {
    if (window.confirm('Supprimer ce ticket définitivement ?')) {
      deleteTicket(id);
      setSelectedTicket(null);
    }
  };

  // Detail view
  if (selectedTicket) {
    return (
      <TicketDetail
        ticket={selectedTicket}
        onBack={() => setSelectedTicket(null)}
        onUpdate={handleUpdateTicket}
        onDelete={handleDeleteTicket}
      />
    );
  }

  // Create form
  if (showForm) {
    return <TicketForm onSubmit={handleCreateTicket} onCancel={() => setShowForm(false)} />;
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: stats.total, icon: Headset, color: 'bg-slate-100 text-slate-700' },
          { label: 'Nouveau', value: stats.nouveau, icon: AlertCircle, color: 'bg-blue-100 text-blue-700' },
          { label: 'En cours', value: stats.enCours, icon: Clock, color: 'bg-amber-100 text-amber-700' },
          { label: 'Traité', value: stats.traite, icon: CheckCircle, color: 'bg-green-100 text-green-700' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
              <s.icon size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
            {STATUS_TABS.map(tab => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.value
                    ? 'bg-white text-slate-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex gap-3">
            {/* Search */}
            <div className="relative flex-1 md:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher un ticket..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>

            {/* New ticket */}
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-medium hover:bg-amber-600 transition-colors"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Nouveau ticket</span>
            </button>
          </div>
        </div>
      </div>

      {/* Ticket list */}
      <div className="grid gap-3">
        <AnimatePresence>
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <Headset size={48} className="mx-auto text-slate-300 mb-4" />
              <p className="text-slate-500">Aucun ticket trouvé</p>
            </div>
          ) : (
            filtered.map(ticket => {
              const SourceIcon = SOURCE_ICONS[ticket.source];
              const priorityStyle = PRIORITY_COLORS[ticket.priority];
              const statusStyle = STATUS_COLORS[ticket.status];
              return (
                <motion.div
                  key={ticket.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-amber-300 hover:shadow-sm transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div
                      onClick={() => setSelectedTicket(ticket)}
                      className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer"
                    >
                      <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <SourceIcon size={18} className="text-slate-500" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-slate-800 truncate">{ticket.clientName}</h3>
                          <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full">{ticket.source}</span>
                        </div>
                        <p className="text-sm text-slate-500 mt-0.5">{ticket.service}</p>
                        <p className="text-xs text-slate-400 mt-1">{ticket.date}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${priorityStyle.bg} ${priorityStyle.text}`}>
                        {ticket.priority}
                      </span>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                        {ticket.status}
                      </span>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteTicket(ticket.id); }}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ---- Ticket Detail ----
function TicketDetail({
  ticket,
  onBack,
  onUpdate,
  onDelete,
}: {
  ticket: Ticket;
  onBack: () => void;
  onUpdate: (t: Ticket) => void;
  onDelete: (id: string) => void;
}) {
  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [assignedTo, setAssignedTo] = useState(ticket.assignedTo || '');
  const [resolution, setResolution] = useState(ticket.resolution || '');

  const handleSave = () => {
    onUpdate({ ...ticket, status, assignedTo: assignedTo || undefined, resolution: resolution || undefined });
  };

  const SourceIcon = SOURCE_ICONS[ticket.source];
  const priorityStyle = PRIORITY_COLORS[ticket.priority];
  const statusStyle = STATUS_COLORS[status];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-700 transition-colors text-sm"
        >
          <ArrowLeft size={18} />
          Retour aux tickets
        </button>
        <button
          onClick={() => onDelete(ticket.id)}
          className="flex items-center gap-2 px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-xl text-sm font-medium transition-colors"
        >
          <Trash2 size={16} />
          Supprimer
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
              <SourceIcon size={22} className="text-slate-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">{ticket.clientName}</h2>
              <p className="text-sm text-slate-500">{ticket.contact} &middot; {ticket.date}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${priorityStyle.bg} ${priorityStyle.text}`}>
              {ticket.priority}
            </span>
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusStyle.bg} ${statusStyle.text}`}>
              {status}
            </span>
            <span className="text-xs px-2.5 py-1 bg-slate-100 text-slate-500 rounded-full">{ticket.source}</span>
          </div>
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-400 mb-1">Service</p>
            <p className="text-sm font-medium text-slate-700">{ticket.service}</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-400 mb-1">ID Ticket</p>
            <p className="text-sm font-medium text-slate-700 font-mono">{ticket.id}</p>
          </div>
        </div>

        {/* Message */}
        <div className="bg-slate-50 rounded-xl p-4 mb-6">
          <p className="text-xs text-slate-400 mb-2">Message</p>
          <p className="text-sm text-slate-700 whitespace-pre-wrap">{ticket.message}</p>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Statut</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value as TicketStatus)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            >
              <option value="Nouveau">Nouveau</option>
              <option value="En cours">En cours</option>
              <option value="Traité">Traité</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Assigné à</label>
            <div className="relative">
              <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={assignedTo}
                onChange={e => setAssignedTo(e.target.value)}
                placeholder="Nom de l'agent"
                className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleSave}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-medium hover:bg-amber-600 transition-colors"
            >
              <Send size={16} />
              Enregistrer
            </button>
          </div>
        </div>

        {/* Resolution */}
        <div>
          <label className="block text-xs text-slate-500 mb-1">Résolution / Notes</label>
          <textarea
            value={resolution}
            onChange={e => setResolution(e.target.value)}
            rows={4}
            placeholder="Ajouter une résolution ou des notes..."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-none"
          />
        </div>
      </div>
    </div>
  );
}

// ---- Ticket Create Form ----
function TicketForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (t: Omit<Ticket, 'id' | 'date'>) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    clientName: '',
    contact: '',
    source: 'Web' as Ticket['source'],
    service: '',
    message: '',
    priority: 'Moyenne' as TicketPriority,
    status: 'Nouveau' as TicketStatus,
  });

  const update = (field: string, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clientName || !form.contact || !form.service || !form.message) return;
    onSubmit(form);
  };

  return (
    <div className="space-y-6">
      <button
        onClick={onCancel}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-700 transition-colors text-sm"
      >
        <ArrowLeft size={18} />
        Retour aux tickets
      </button>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-800">Nouveau ticket</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Nom du client *</label>
            <input
              type="text"
              value={form.clientName}
              onChange={e => update('clientName', e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Contact *</label>
            <input
              type="text"
              value={form.contact}
              onChange={e => update('contact', e.target.value)}
              placeholder="Tél ou email"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Source</label>
            <select
              value={form.source}
              onChange={e => update('source', e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            >
              <option value="Web">Web</option>
              <option value="Email">Email</option>
              <option value="Téléphone">Téléphone</option>
              <option value="Guichet">Guichet</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Service *</label>
            <input
              type="text"
              value={form.service}
              onChange={e => update('service', e.target.value)}
              placeholder="Ex: Immobilier, Logistique..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Priorité</label>
            <select
              value={form.priority}
              onChange={e => update('priority', e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            >
              <option value="Basse">Basse</option>
              <option value="Moyenne">Moyenne</option>
              <option value="Haute">Haute</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-500 mb-1">Message *</label>
          <textarea
            value={form.message}
            onChange={e => update('message', e.target.value)}
            rows={4}
            placeholder="Décrivez le problème ou la demande..."
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-none"
            required
          />
        </div>

        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 bg-slate-100 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-200 transition-colors"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2 bg-amber-500 text-white rounded-xl text-sm font-medium hover:bg-amber-600 transition-colors"
          >
            <Plus size={16} />
            Créer le ticket
          </button>
        </div>
      </form>
    </div>
  );
}

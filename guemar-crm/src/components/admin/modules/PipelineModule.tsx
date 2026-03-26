import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, X, ChevronLeft, ChevronRight, TrendingUp,
  DollarSign, Target, BarChart3, Calendar, Briefcase, Trash2
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import type { Deal, DealStage } from '../../../types';

const STAGE_ORDER: DealStage[] = ['lead', 'qualification', 'proposition', 'negociation', 'gagne', 'perdu'];

const STAGE_CONFIG: Record<DealStage, { label: string; color: string; bg: string; border: string; badge: string }> = {
  lead:          { label: 'Lead',          color: 'text-blue-700',   bg: 'bg-blue-50',   border: 'border-blue-200',   badge: 'bg-blue-100 text-blue-700' },
  qualification: { label: 'Qualification', color: 'text-cyan-700',   bg: 'bg-cyan-50',   border: 'border-cyan-200',   badge: 'bg-cyan-100 text-cyan-700' },
  proposition:   { label: 'Proposition',   color: 'text-amber-700',  bg: 'bg-amber-50',  border: 'border-amber-200',  badge: 'bg-amber-100 text-amber-700' },
  negociation:   { label: 'N\u00e9gociation',  color: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200', badge: 'bg-orange-100 text-orange-700' },
  gagne:         { label: 'Gagn\u00e9',        color: 'text-green-700',  bg: 'bg-green-50',  border: 'border-green-200',  badge: 'bg-green-100 text-green-700' },
  perdu:         { label: 'Perdu',         color: 'text-red-700',    bg: 'bg-red-50',    border: 'border-red-200',    badge: 'bg-red-100 text-red-700' },
};

const formatAmount = (amount: number) => new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';

export default function PipelineModule() {
  const { deals, addDeal, updateDeal, deleteDeal, clients } = useData();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    clientId: '',
    value: '',
    service: '',
    description: '',
    expectedCloseDate: '',
    probability: '50',
  });

  // Pipeline stats
  const stats = useMemo(() => {
    const totalValue = deals.reduce((sum, d) => sum + d.value, 0);
    const weightedValue = deals.reduce((sum, d) => sum + d.value * (d.probability / 100), 0);
    const won = deals.filter(d => d.stage === 'gagne').length;
    const lost = deals.filter(d => d.stage === 'perdu').length;
    const winRate = won + lost > 0 ? (won / (won + lost)) * 100 : 0;
    const avgDealSize = deals.length > 0 ? totalValue / deals.length : 0;
    return { totalValue, weightedValue, winRate, avgDealSize };
  }, [deals]);

  // Group deals by stage
  const dealsByStage = useMemo(() => {
    const grouped: Record<DealStage, Deal[]> = {
      lead: [], qualification: [], proposition: [], negociation: [], gagne: [], perdu: [],
    };
    deals.forEach(d => {
      if (grouped[d.stage]) grouped[d.stage].push(d);
    });
    return grouped;
  }, [deals]);

  const moveDeal = (deal: Deal, direction: -1 | 1) => {
    const currentIndex = STAGE_ORDER.indexOf(deal.stage);
    const newIndex = currentIndex + direction;
    if (newIndex < 0 || newIndex >= STAGE_ORDER.length) return;
    const newStage = STAGE_ORDER[newIndex];
    const now = new Date().toISOString().split('T')[0];
    updateDeal({
      ...deal,
      stage: newStage,
      updatedAt: now,
      ...(newStage === 'gagne' ? { closedAt: now, probability: 100 } : {}),
      ...(newStage === 'perdu' ? { closedAt: now, probability: 0 } : {}),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find(c => c.id === form.clientId);
    if (!client || !form.title || !form.value) return;
    const now = new Date().toISOString().split('T')[0];
    const newDeal: Deal = {
      id: `deal-${Date.now()}`,
      title: form.title,
      clientId: form.clientId,
      clientName: client.name,
      stage: 'lead',
      value: Number(form.value),
      currency: 'FCFA',
      probability: Number(form.probability),
      service: form.service,
      description: form.description || undefined,
      expectedCloseDate: form.expectedCloseDate || undefined,
      notes: [],
      createdAt: now,
      updatedAt: now,
    };
    addDeal(newDeal);
    setForm({ title: '', clientId: '', value: '', service: '', description: '', expectedCloseDate: '', probability: '50' });
    setShowModal(false);
  };

  const statCards = [
    { label: 'Pipeline Total', value: formatAmount(stats.totalValue), icon: DollarSign, color: 'text-blue-600 bg-blue-100' },
    { label: 'Valeur Pond\u00e9r\u00e9e', value: formatAmount(stats.weightedValue), icon: TrendingUp, color: 'text-green-600 bg-green-100' },
    { label: 'Taux de Succ\u00e8s', value: `${stats.winRate.toFixed(1)}%`, icon: Target, color: 'text-amber-600 bg-amber-100' },
    { label: 'Taille Moyenne', value: formatAmount(stats.avgDealSize), icon: BarChart3, color: 'text-purple-600 bg-purple-100' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pipeline Commercial</h1>
          <p className="text-gray-500 text-sm mt-1">Suivez vos opportunit\u00e9s de vente</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus size={18} />
          Nouveau Deal
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-lg ${stat.color}`}>
                <stat.icon size={20} />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
                <p className="text-lg font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Kanban Board */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4" style={{ minWidth: `${STAGE_ORDER.length * 296}px` }}>
          {STAGE_ORDER.map((stage) => {
            const config = STAGE_CONFIG[stage];
            const stageDeals = dealsByStage[stage];
            const stageTotal = stageDeals.reduce((sum, d) => sum + d.value, 0);

            return (
              <div key={stage} className={`min-w-[280px] flex-1 rounded-xl ${config.bg} border ${config.border}`}>
                {/* Column Header */}
                <div className="p-3 border-b border-opacity-50" style={{ borderColor: 'inherit' }}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`font-semibold text-sm ${config.color}`}>{config.label}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${config.badge}`}>
                      {stageDeals.length}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{formatAmount(stageTotal)}</p>
                </div>

                {/* Cards */}
                <div className="p-2 space-y-2 max-h-[calc(100vh-360px)] overflow-y-auto">
                  <AnimatePresence>
                    {stageDeals.map((deal) => {
                      const stageIdx = STAGE_ORDER.indexOf(deal.stage);
                      return (
                        <motion.div
                          key={deal.id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className="bg-white rounded-xl shadow-sm p-3 border border-gray-100"
                        >
                          <h4 className="font-semibold text-sm text-gray-900 mb-1 leading-tight">{deal.title}</h4>
                          <p className="text-xs text-gray-500 mb-2">{deal.clientName}</p>
                          <p className="text-sm font-bold text-gray-800 mb-2">{formatAmount(deal.value)}</p>

                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <Target size={10} />
                              {deal.probability}%
                            </span>
                            {deal.expectedCloseDate && (
                              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Calendar size={10} />
                                {deal.expectedCloseDate}
                              </span>
                            )}
                          </div>

                          {deal.service && (
                            <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full mb-2">
                              <Briefcase size={10} />
                              {deal.service}
                            </span>
                          )}

                          {/* Move Buttons */}
                          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-50">
                            <button
                              onClick={() => moveDeal(deal, -1)}
                              disabled={stageIdx === 0}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                              title="Étape précédente"
                            >
                              <ChevronLeft size={16} />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Supprimer le deal "${deal.title}" ?`)) {
                                  deleteDeal(deal.id);
                                }
                              }}
                              className="p-1.5 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                              title="Supprimer"
                            >
                              <Trash2 size={14} />
                            </button>
                            <button
                              onClick={() => moveDeal(deal, 1)}
                              disabled={stageIdx === STAGE_ORDER.length - 1}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                              title="Étape suivante"
                            >
                              <ChevronRight size={16} />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

                  {stageDeals.length === 0 && (
                    <p className="text-xs text-gray-400 text-center py-6">Aucun deal</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Deal Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between p-5 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900">Nouveau Deal</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-400"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="Ex: Fourniture ciment..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>

                {/* Client */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Client *</label>
                  <select
                    required
                    value={form.clientId}
                    onChange={(e) => setForm(f => ({ ...f, clientId: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="">S\u00e9lectionner un client</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Value & Probability */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Valeur (FCFA) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={form.value}
                      onChange={(e) => setForm(f => ({ ...f, value: e.target.value }))}
                      placeholder="0"
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Probabilit\u00e9 (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={form.probability}
                      onChange={(e) => setForm(f => ({ ...f, probability: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>

                {/* Service */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Service</label>
                  <input
                    type="text"
                    value={form.service}
                    onChange={(e) => setForm(f => ({ ...f, service: e.target.value }))}
                    placeholder="Ex: Commerce G\u00e9n\u00e9ral, Immobilier..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>

                {/* Expected Close Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date de cl\u00f4ture pr\u00e9vue</label>
                  <input
                    type="date"
                    value={form.expectedCloseDate}
                    onChange={(e) => setForm(f => ({ ...f, expectedCloseDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                    rows={3}
                    placeholder="D\u00e9tails du deal..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors text-sm"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors text-sm"
                  >
                    Cr\u00e9er le Deal
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

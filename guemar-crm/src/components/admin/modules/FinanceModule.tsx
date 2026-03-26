import React, { useState, useMemo } from 'react';
import { useData } from '../../../context/DataContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Plus,
  Search,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
  Filter,
  Trash2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import type { Transaction, TransactionType, TransactionCategory } from '../../../types';

const formatAmount = (amount: number) =>
  new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';

const CATEGORIES: TransactionCategory[] = ['Ventes', 'Immobilier', 'Maintenance', 'Salaires', 'Carburant', 'Loyer', 'Logistique/Achat', 'Autre'];
const PIE_COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#6366f1'];

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' as const },
  }),
};

const FinanceModule: React.FC = () => {
  const { transactions, addTransaction, deleteTransaction } = useData();
  const [filterType, setFilterType] = useState<'Tous' | TransactionType>('Tous');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [newTx, setNewTx] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    amount: '',
    type: 'Recette' as TransactionType,
    category: 'Ventes' as TransactionCategory,
    reference: '',
  });

  // Stats
  const totalRecettes = transactions.filter(t => t.type === 'Recette').reduce((s, t) => s + t.amount, 0);
  const totalDepenses = transactions.filter(t => t.type === 'Dépense').reduce((s, t) => s + t.amount, 0);
  const solde = totalRecettes - totalDepenses;

  const stats = [
    { label: 'Total recettes', value: formatAmount(totalRecettes), icon: <TrendingUp className="w-5 h-5" />, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: 'Total dépenses', value: formatAmount(totalDepenses), icon: <TrendingDown className="w-5 h-5" />, color: 'text-red-600', bg: 'bg-red-100' },
    { label: 'Solde', value: formatAmount(solde), icon: <DollarSign className="w-5 h-5" />, color: solde >= 0 ? 'text-emerald-600' : 'text-red-600', bg: solde >= 0 ? 'bg-emerald-100' : 'bg-red-100' },
    { label: 'Nb transactions', value: transactions.length.toString(), icon: <Receipt className="w-5 h-5" />, color: 'text-amber-600', bg: 'bg-amber-100' },
  ];

  // Chart data - last 6 months
  const now = new Date();
  const barData = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const month = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      const monthName = month.toLocaleDateString('fr-FR', { month: 'short' });
      const recettes = transactions
        .filter(t => {
          const d = new Date(t.date);
          return t.type === 'Recette' && d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear();
        })
        .reduce((s, t) => s + t.amount, 0);
      const depenses = transactions
        .filter(t => {
          const d = new Date(t.date);
          return t.type === 'Dépense' && d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear();
        })
        .reduce((s, t) => s + t.amount, 0);
      return { name: monthName, Recettes: recettes, Dépenses: depenses };
    });
  }, [transactions]);

  // Category breakdown pie data
  const pieData = useMemo(() => {
    const catMap: Record<string, number> = {};
    transactions.forEach(t => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount;
    });
    return Object.entries(catMap).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(t => filterType === 'Tous' || t.type === filterType)
      .filter(t =>
        searchQuery === '' ||
        t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.reference || '').toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, filterType, searchQuery]);

  const handleAddTransaction = () => {
    if (!newTx.description || !newTx.amount) return;
    const tx: Transaction = {
      id: `tr-${Date.now()}`,
      date: newTx.date,
      description: newTx.description,
      amount: Number(newTx.amount),
      type: newTx.type,
      category: newTx.category,
      reference: newTx.reference || undefined,
    };
    addTransaction(tx);
    setShowModal(false);
    setNewTx({ date: new Date().toISOString().split('T')[0], description: '', amount: '', type: 'Recette', category: 'Ventes', reference: '' });
  };

  const customTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload) return null;
    return (
      <div className="bg-white rounded-xl p-3 shadow-lg border border-slate-100">
        <p className="text-sm font-medium text-slate-700 mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.dataKey} className="text-sm" style={{ color: p.color }}>
            {p.dataKey}: {formatAmount(p.value)}
          </p>
        ))}
      </div>
    );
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
            <DollarSign className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Finance</h2>
            <p className="text-sm text-slate-500">Suivi des recettes et dépenses</p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 text-white rounded-xl font-medium hover:bg-amber-600 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Nouvelle transaction
        </motion.button>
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
            <p className="text-lg font-bold text-slate-800 truncate">{stat.value}</p>
            <p className="text-sm text-slate-500">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-amber-500" />
            Recettes vs Dépenses (6 mois)
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
              <Tooltip content={customTooltip} />
              <Bar dataKey="Recettes" fill="#10b981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Dépenses" fill="#ef4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Filter className="w-5 h-5 text-amber-500" />
            Répartition par catégorie
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
                label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {pieData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: any) => formatAmount(value)} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Transaction List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
      >
        <div className="p-4 border-b border-slate-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <h3 className="text-lg font-semibold text-slate-800">Transactions</h3>
            <div className="flex items-center gap-3 flex-wrap">
              {/* Filter buttons */}
              <div className="flex items-center bg-slate-100 rounded-xl p-1">
                {(['Tous', 'Recette', 'Dépense'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      filterType === type
                        ? 'bg-white text-slate-800 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Rechercher..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400 w-48"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 text-left">
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Date</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Description</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Catégorie</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase">Référence</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase text-right">Montant</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase text-center w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.map(tx => (
                <motion.tr
                  key={tx.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-3 text-sm text-slate-600">{tx.date}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${tx.type === 'Recette' ? 'bg-emerald-100' : 'bg-red-100'}`}>
                        {tx.type === 'Recette'
                          ? <ArrowUpRight className="w-4 h-4 text-emerald-600" />
                          : <ArrowDownRight className="w-4 h-4 text-red-600" />
                        }
                      </div>
                      <span className="text-sm font-medium text-slate-700">{tx.description}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">{tx.category}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500 font-mono">{tx.reference || '—'}</td>
                  <td className={`px-4 py-3 text-sm font-semibold text-right ${tx.type === 'Recette' ? 'text-emerald-600' : 'text-red-600'}`}>
                    {tx.type === 'Recette' ? '+' : '-'}{formatAmount(tx.amount)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => {
                        if (window.confirm(`Supprimer la transaction "${tx.description}" ?`)) {
                          deleteTransaction(tx.id);
                        }
                      }}
                      className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </motion.tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    Aucune transaction trouvée
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Add Transaction Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25 }}
              className="bg-white rounded-2xl w-full max-w-lg shadow-xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-5 border-b border-slate-100">
                <h3 className="text-lg font-bold text-slate-800">Nouvelle transaction</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                {/* Date */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={newTx.date}
                    onChange={e => setNewTx({ ...newTx, date: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <input
                    type="text"
                    placeholder="Ex: Vente ciment"
                    value={newTx.description}
                    onChange={e => setNewTx({ ...newTx, description: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                  />
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Montant (FCFA)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={newTx.amount}
                    onChange={e => setNewTx({ ...newTx, amount: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                  />
                </div>

                {/* Type */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                  <div className="flex gap-3">
                    {(['Recette', 'Dépense'] as TransactionType[]).map(type => (
                      <button
                        key={type}
                        onClick={() => setNewTx({ ...newTx, type })}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                          newTx.type === type
                            ? type === 'Recette'
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                              : 'bg-red-50 border-red-300 text-red-700'
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Catégorie</label>
                  <select
                    value={newTx.category}
                    onChange={e => setNewTx({ ...newTx, category: e.target.value as TransactionCategory })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400 bg-white"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Reference */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Référence (optionnel)</label>
                  <input
                    type="text"
                    placeholder="Ex: FACT-2026-005"
                    value={newTx.reference}
                    onChange={e => setNewTx({ ...newTx, reference: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 p-5 border-t border-slate-100">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Annuler
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddTransaction}
                  disabled={!newTx.description || !newTx.amount}
                  className="px-5 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-medium hover:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                  Ajouter
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FinanceModule;

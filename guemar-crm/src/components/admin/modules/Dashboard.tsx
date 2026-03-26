import React from 'react';
import { useData } from '../../../context/DataContext';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Users,
  ShoppingCart,
  FileText,
  Truck,
  DollarSign,
  Package,
  AlertTriangle,
  Bell,
  ChevronRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface DashboardProps {
  onNavigate: (module: string) => void;
}

const formatAmount = (amount: number) =>
  new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { clients, transactions, invoices, products, deals } = useData();

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  // --- Stat calculations ---

  const totalClients = clients?.length || 0;

  const caThisMois = (transactions || [])
    .filter((t: any) => {
      const d = new Date(t.date);
      return (
        t.type === 'Recette' &&
        d.getMonth() === currentMonth &&
        d.getFullYear() === currentYear
      );
    })
    .reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);

  const unpaidInvoices = (invoices || []).filter(
    (inv: any) => inv.status !== 'Payée' && inv.status !== 'payée' && inv.status !== 'paid'
  );

  const lowStockProducts = (products || []).filter(
    (p: any) => Number(p.quantity) < Number(p.minStock)
  );

  // --- Revenue chart data (last 6 months) ---

  const revenueData = Array.from({ length: 6 }, (_, i) => {
    const month = new Date(currentYear, currentMonth - 5 + i, 1);
    const monthName = month.toLocaleDateString('fr-FR', { month: 'short' });
    const revenue = (transactions || [])
      .filter((t: any) => {
        const d = new Date(t.date);
        return (
          t.type === 'Recette' &&
          d.getMonth() === month.getMonth() &&
          d.getFullYear() === month.getFullYear()
        );
      })
      .reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);
    return { name: monthName, revenue };
  });

  // --- Active deals close to deadline (within 7 days) ---

  const urgentDeals = (deals || []).filter((deal: any) => {
    if (deal.status === 'Gagné' || deal.status === 'Perdu' || deal.status === 'won' || deal.status === 'lost') return false;
    const deadline = new Date(deal.deadline || deal.closeDate || deal.expectedCloseDate);
    if (isNaN(deadline.getTime())) return false;
    const diffDays = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 7;
  });

  // --- Recent transactions ---

  const recentTransactions = [...(transactions || [])]
    .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // --- Stat cards config ---

  const statCards = [
    {
      title: 'Clients total',
      value: totalClients,
      icon: Users,
      color: 'blue',
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      border: 'border-blue-100',
      onClick: () => onNavigate('clients'),
    },
    {
      title: 'CA du mois',
      value: formatAmount(caThisMois),
      icon: DollarSign,
      color: 'green',
      bg: 'bg-green-50',
      text: 'text-green-600',
      border: 'border-green-100',
      onClick: () => onNavigate('transactions'),
    },
    {
      title: 'Factures en attente',
      value: unpaidInvoices.length,
      icon: FileText,
      color: 'orange',
      bg: 'bg-orange-50',
      text: 'text-orange-600',
      border: 'border-orange-100',
      onClick: () => onNavigate('invoices'),
    },
    {
      title: 'Produits en alerte stock',
      value: lowStockProducts.length,
      icon: Package,
      color: 'red',
      bg: 'bg-red-50',
      text: 'text-red-600',
      border: 'border-red-100',
      onClick: () => onNavigate('products'),
    },
  ];

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.4, ease: 'easeOut' as const },
    }),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Tableau de bord</h1>
        <p className="text-slate-500 mt-1">Vue d'ensemble de votre activité</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              custom={i}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
              onClick={card.onClick}
              className={`cursor-pointer rounded-2xl border ${card.border} ${card.bg} p-5 shadow-sm hover:shadow-md transition-shadow`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.title}</p>
                  <p className={`text-2xl font-bold mt-1 ${card.text}`}>{card.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${card.bg}`}>
                  <Icon className={`w-6 h-6 ${card.text}`} />
                </div>
              </div>
              <div className="flex items-center mt-3 text-xs text-slate-400">
                <span>Voir détails</span>
                <ChevronRight className="w-3 h-3 ml-1" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Revenue Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Évolution du chiffre d'affaires</h2>
            <p className="text-sm text-slate-500">Derniers 6 mois</p>
          </div>
          <TrendingUp className="w-5 h-5 text-amber-500" />
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(value: any) => [formatAmount(value), 'Recettes']}
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#f59e0b"
                strokeWidth={2}
                fill="url(#revenueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-semibold text-slate-800">Alertes rapides</h2>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {lowStockProducts.length === 0 && unpaidInvoices.length === 0 && urgentDeals.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">Aucune alerte pour le moment</p>
            )}

            {lowStockProducts.slice(0, 3).map((product: any, i: number) => (
              <div
                key={`stock-${i}`}
                className="flex items-start gap-3 p-3 rounded-xl bg-red-50 border border-red-100 cursor-pointer hover:bg-red-100 transition-colors"
                onClick={() => onNavigate('products')}
              >
                <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-700">Stock bas : {product.name}</p>
                  <p className="text-xs text-slate-500">
                    {product.quantity} restant(s) — minimum : {product.minStock}
                  </p>
                </div>
              </div>
            ))}

            {unpaidInvoices.slice(0, 3).map((inv: any, i: number) => (
              <div
                key={`inv-${i}`}
                className="flex items-start gap-3 p-3 rounded-xl bg-orange-50 border border-orange-100 cursor-pointer hover:bg-orange-100 transition-colors"
                onClick={() => onNavigate('invoices')}
              >
                <FileText className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    Facture impayée : {inv.number || inv.invoiceNumber || `#${inv.id}`}
                  </p>
                  <p className="text-xs text-slate-500">
                    {inv.clientName || inv.client} — {formatAmount(Number(inv.total) || Number(inv.amount) || 0)}
                  </p>
                </div>
              </div>
            ))}

            {urgentDeals.slice(0, 3).map((deal: any, i: number) => (
              <div
                key={`deal-${i}`}
                className="flex items-start gap-3 p-3 rounded-xl bg-amber-50 border border-amber-100 cursor-pointer hover:bg-amber-100 transition-colors"
                onClick={() => onNavigate('deals')}
              >
                <TrendingDown className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    Affaire proche de l'échéance : {deal.name || deal.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatAmount(Number(deal.value) || Number(deal.amount) || 0)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800">Activité récente</h2>
            <button
              onClick={() => onNavigate('transactions')}
              className="text-sm text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1"
            >
              Tout voir <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {recentTransactions.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">Aucune transaction récente</p>
            )}
            {recentTransactions.map((tx: any, i: number) => {
              const isRecette = tx.type === 'Recette';
              return (
                <div
                  key={`tx-${i}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        isRecette ? 'bg-green-100' : 'bg-red-100'
                      }`}
                    >
                      {isRecette ? (
                        <TrendingUp className="w-4 h-4 text-green-600" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700">
                        {tx.description || tx.label || tx.type}
                      </p>
                      <p className="text-xs text-slate-400">
                        {new Date(tx.date).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`text-sm font-semibold ${
                      isRecette ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {isRecette ? '+' : '-'}
                    {formatAmount(Number(tx.amount) || 0)}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;

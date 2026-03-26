import { useState, useEffect, useMemo, useRef } from 'react';
import { useData } from '../../context/DataContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  Users,
  TrendingUp,
  Package,
  FileText,
  Wallet,
  Truck,
} from 'lucide-react';
import type { Client, Deal, Product, Invoice, Transaction, Vehicle } from '../../types';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (module: string) => void;
}

interface SearchResult {
  id: string;
  name: string;
  subtitle: string;
  amount?: number;
  category: string;
  module: string;
  icon: React.ReactNode;
}

const formatAmount = (amount: number): string =>
  new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';

const MAX_PER_CATEGORY = 5;

export default function GlobalSearch({ isOpen, onClose, onNavigate }: GlobalSearchProps) {
  const { clients, deals, products, invoices, transactions, vehicles } = useData();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Escape to close
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    if (!query.trim()) return {};

    const q = query.toLowerCase().trim();
    const grouped: Record<string, SearchResult[]> = {};

    const addResults = (key: string, items: SearchResult[]) => {
      if (items.length > 0) {
        grouped[key] = items.slice(0, MAX_PER_CATEGORY);
      }
    };

    // Clients
    const clientResults: SearchResult[] = clients
      .filter(
        (c: Client) =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          (c.company && c.company.toLowerCase().includes(q)) ||
          c.tags.some((t) => t.toLowerCase().includes(q))
      )
      .map((c: Client) => ({
        id: c.id,
        name: c.name,
        subtitle: c.company || c.type,
        amount: c.totalSpent > 0 ? c.totalSpent : undefined,
        category: 'Clients',
        module: 'clients',
        icon: <Users className="w-4 h-4" />,
      }));
    addResults('Clients', clientResults);

    // Deals
    const dealResults: SearchResult[] = deals
      .filter(
        (d: Deal) =>
          d.title.toLowerCase().includes(q) ||
          d.clientName.toLowerCase().includes(q) ||
          d.service.toLowerCase().includes(q) ||
          d.stage.toLowerCase().includes(q)
      )
      .map((d: Deal) => ({
        id: d.id,
        name: d.title,
        subtitle: `${d.clientName} · ${d.service}`,
        amount: d.value,
        category: 'Deals',
        module: 'pipeline',
        icon: <TrendingUp className="w-4 h-4" />,
      }));
    addResults('Deals', dealResults);

    // Produits
    const productResults: SearchResult[] = products
      .filter(
        (p: Product) =>
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.supplier && p.supplier.toLowerCase().includes(q))
      )
      .map((p: Product) => ({
        id: p.id,
        name: p.name,
        subtitle: `${p.category} · ${p.code}`,
        amount: p.sellingPrice,
        category: 'Produits',
        module: 'stock',
        icon: <Package className="w-4 h-4" />,
      }));
    addResults('Produits', productResults);

    // Factures
    const invoiceResults: SearchResult[] = invoices
      .filter(
        (inv: Invoice) =>
          inv.number.toLowerCase().includes(q) ||
          inv.clientName.toLowerCase().includes(q) ||
          inv.status.toLowerCase().includes(q) ||
          inv.type.toLowerCase().includes(q)
      )
      .map((inv: Invoice) => ({
        id: inv.id,
        name: inv.number,
        subtitle: `${inv.clientName} · ${inv.type === 'devis' ? 'Devis' : 'Facture'} · ${inv.status}`,
        amount: inv.total,
        category: 'Factures',
        module: 'invoices',
        icon: <FileText className="w-4 h-4" />,
      }));
    addResults('Factures', invoiceResults);

    // Transactions
    const transactionResults: SearchResult[] = transactions
      .filter(
        (t: Transaction) =>
          t.description.toLowerCase().includes(q) ||
          t.type.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.reference && t.reference.toLowerCase().includes(q))
      )
      .map((t: Transaction) => ({
        id: t.id,
        name: t.description,
        subtitle: `${t.type} · ${t.category}`,
        amount: t.amount,
        category: 'Transactions',
        module: 'finance',
        icon: <Wallet className="w-4 h-4" />,
      }));
    addResults('Transactions', transactionResults);

    // Véhicules
    const vehicleResults: SearchResult[] = vehicles
      .filter(
        (v: Vehicle) =>
          v.plate.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          v.type.toLowerCase().includes(q) ||
          v.status.toLowerCase().includes(q)
      )
      .map((v: Vehicle) => ({
        id: v.id,
        name: `${v.plate} — ${v.model}`,
        subtitle: `${v.type} · ${v.status}`,
        category: 'Véhicules',
        module: 'logistics',
        icon: <Truck className="w-4 h-4" />,
      }));
    addResults('Véhicules', vehicleResults);

    return grouped;
  }, [query, clients, deals, products, invoices, transactions, vehicles]);

  const hasResults = Object.keys(results).length > 0;
  const totalResults = Object.values(results).reduce((sum, arr) => sum + arr.length, 0);

  const handleSelect = (module: string) => {
    onNavigate(module);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Dialog */}
          <motion.div
            className="relative w-full max-w-2xl mx-4 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-700">
              <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher..."
                className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 text-base outline-none"
              />
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results area */}
            <div className="max-h-[60vh] overflow-y-auto">
              {/* Empty state */}
              {!query.trim() && (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                  <Search className="w-10 h-10 mb-3 text-slate-600" />
                  <p className="text-sm">Appuyez sur <kbd className="px-2 py-0.5 mx-1 bg-slate-700 text-slate-300 rounded text-xs font-mono">⌘K</kbd> pour rechercher</p>
                </div>
              )}

              {/* No results */}
              {query.trim() && !hasResults && (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                  <p className="text-sm">Aucun résultat pour &laquo;&nbsp;<span className="text-slate-300">{query}</span>&nbsp;&raquo;</p>
                </div>
              )}

              {/* Grouped results */}
              {hasResults && (
                <div className="py-2">
                  {Object.entries(results).map(([category, items]) => (
                    <div key={category}>
                      {/* Category header */}
                      <div className="flex items-center gap-2 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {items[0]?.icon}
                        <span>{category}</span>
                        <span className="ml-auto text-slate-600">{items.length}</span>
                      </div>

                      {/* Items */}
                      {items.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleSelect(item.module)}
                          className="w-full flex items-center gap-3 px-5 py-2.5 hover:bg-slate-700/60 transition-colors text-left group"
                        >
                          <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-slate-700 group-hover:bg-amber-500/20 flex items-center justify-center text-slate-400 group-hover:text-amber-400 transition-colors">
                            {item.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-slate-200 truncate group-hover:text-amber-300 transition-colors">
                              {item.name}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {item.subtitle}
                            </p>
                          </div>
                          {item.amount !== undefined && (
                            <span className="flex-shrink-0 text-xs font-medium text-slate-400 tabular-nums">
                              {formatAmount(item.amount)}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  ))}

                  {/* Footer */}
                  <div className="px-5 py-3 border-t border-slate-700 text-xs text-slate-500 text-center">
                    {totalResults} résultat{totalResults > 1 ? 's' : ''} trouvé{totalResults > 1 ? 's' : ''}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

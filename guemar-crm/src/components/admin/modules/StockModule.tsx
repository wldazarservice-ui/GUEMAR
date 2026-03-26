import React, { useState, useMemo } from 'react';
import { useData } from '../../../context/DataContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package,
  Search,
  Plus,
  Edit3,
  Save,
  X,
  AlertTriangle,
  Warehouse,
  BarChart3,
  Filter,
  TrendingUp,
  MapPin,
  Layers,
  ChevronDown,
  ShoppingCart,
  ArrowDownCircle,
  Trash2,
} from 'lucide-react';
import type { Product, ProductCategory } from '../../../types';

const formatAmount = (amount: number) =>
  new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';

const CATEGORIES: ProductCategory[] = ['Agro', 'Matériaux', 'Pièces', 'Services', 'Carburant', 'Autre'];

const CATEGORY_COLORS: Record<ProductCategory, string> = {
  Agro: 'bg-green-100 text-green-700',
  Matériaux: 'bg-blue-100 text-blue-700',
  Pièces: 'bg-orange-100 text-orange-700',
  Services: 'bg-purple-100 text-purple-700',
  Carburant: 'bg-red-100 text-red-700',
  Autre: 'bg-gray-100 text-gray-700',
};

type TabKey = 'produits' | 'entrepots' | 'alertes';

const generateCode = () => {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `PRD-${num}`;
};

const emptyProduct: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> = {
  code: '',
  name: '',
  category: 'Autre',
  unit: 'Unité',
  quantity: 0,
  minStock: 0,
  purchasePrice: 0,
  sellingPrice: 0,
  supplier: '',
  warehouseId: '',
};

const StockModule: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct, warehouses } = useData();

  const [activeTab, setActiveTab] = useState<TabKey>('produits');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Tous' | ProductCategory>('Tous');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState({ ...emptyProduct, code: generateCode() });

  // --- Stats ---
  const stats = useMemo(() => {
    const totalProducts = products.length;
    const totalStockValue = products.reduce((sum, p) => sum + p.quantity * p.purchasePrice, 0);
    const lowStockCount = products.filter(p => p.quantity < p.minStock).length;
    const categoriesCount = new Set(products.map(p => p.category)).size;
    return { totalProducts, totalStockValue, lowStockCount, categoriesCount };
  }, [products]);

  // --- Filtered products ---
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.code.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === 'Tous' || p.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter]);

  // --- Low stock products ---
  const lowStockProducts = useMemo(() => {
    return products.filter(p => p.quantity < p.minStock);
  }, [products]);

  // --- Handlers ---
  const handleAddProduct = () => {
    const now = new Date().toISOString().split('T')[0];
    const product: Product = {
      ...newProduct,
      id: `prd-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    addProduct(product);
    setNewProduct({ ...emptyProduct, code: generateCode() });
    setShowAddModal(false);
  };

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setEditData({ ...product });
  };

  const saveEdit = () => {
    if (editData) {
      updateProduct({ ...editData, updatedAt: new Date().toISOString().split('T')[0] });
      setEditingId(null);
      setEditData(null);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData(null);
  };

  const getWarehouseName = (id?: string) => {
    if (!id) return '—';
    return warehouses.find(w => w.id === id)?.name || id;
  };

  const margin = (p: Product) => {
    if (p.purchasePrice === 0) return 0;
    return ((p.sellingPrice - p.purchasePrice) / p.purchasePrice) * 100;
  };

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'produits', label: 'Produits', icon: <Package size={16} /> },
    { key: 'entrepots', label: 'Entrepots', icon: <Warehouse size={16} /> },
    { key: 'alertes', label: 'Alertes Stock', icon: <AlertTriangle size={16} /> },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Stock & Produits</h1>
          <p className="text-gray-500 text-sm mt-1">Gestion des produits, entrepots et alertes de stock</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Produits', value: stats.totalProducts, icon: <Package size={22} />, color: 'from-blue-500 to-blue-600' },
          { label: 'Valeur du Stock', value: formatAmount(stats.totalStockValue), icon: <BarChart3 size={22} />, color: 'from-green-500 to-green-600' },
          { label: 'Alertes Stock Bas', value: stats.lowStockCount, icon: <AlertTriangle size={22} />, color: stats.lowStockCount > 0 ? 'from-red-500 to-red-600' : 'from-gray-400 to-gray-500' },
          { label: 'Categories', value: stats.categoriesCount, icon: <Layers size={22} />, color: 'from-purple-500 to-purple-600' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4"
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">{stat.label}</p>
              <p className="text-lg font-bold text-gray-900 mt-0.5">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.icon}
            {tab.label}
            {tab.key === 'alertes' && stats.lowStockCount > 0 && (
              <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {stats.lowStockCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {/* =============== PRODUITS TAB =============== */}
        {activeTab === 'produits' && (
          <motion.div
            key="produits"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Toolbar */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full sm:w-auto">
                <div className="relative flex-1 min-w-0">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Rechercher (nom, code, categorie)..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="relative">
                  <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value as 'Tous' | ProductCategory)}
                    className="pl-8 pr-8 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white cursor-pointer"
                  >
                    <option value="Tous">Tous</option>
                    {CATEGORIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>
              <button
                onClick={() => {
                  setNewProduct({ ...emptyProduct, code: generateCode() });
                  setShowAddModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <Plus size={16} />
                Ajouter un Produit
              </button>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="text-left px-4 py-3 font-semibold text-gray-600">Code</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600">Nom</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600">Categorie</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-600">Qte</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-600">Min</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-600">Prix Achat</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-600">Prix Vente</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-600">Marge%</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600">Fournisseur</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600">Entrepot</th>
                      <th className="text-center px-4 py-3 font-semibold text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.length === 0 && (
                      <tr>
                        <td colSpan={11} className="text-center py-12 text-gray-400">
                          Aucun produit trouve
                        </td>
                      </tr>
                    )}
                    {filteredProducts.map(product => {
                      const isEditing = editingId === product.id;
                      const p = isEditing && editData ? editData : product;
                      const isLowStock = p.quantity < p.minStock;

                      return (
                        <tr
                          key={product.id}
                          className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${
                            isLowStock ? 'bg-red-50/60' : ''
                          }`}
                        >
                          <td className="px-4 py-3 font-mono text-xs text-gray-500">{p.code}</td>
                          <td className="px-4 py-3 font-medium text-gray-900">
                            {isEditing ? (
                              <input
                                type="text"
                                value={p.name}
                                onChange={e => setEditData({ ...p, name: e.target.value })}
                                className="w-full px-2 py-1 border rounded text-sm"
                              />
                            ) : (
                              p.name
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {isEditing ? (
                              <select
                                value={p.category}
                                onChange={e => setEditData({ ...p, category: e.target.value as ProductCategory })}
                                className="px-2 py-1 border rounded text-sm"
                              >
                                {CATEGORIES.map(c => (
                                  <option key={c} value={c}>{c}</option>
                                ))}
                              </select>
                            ) : (
                              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[p.category]}`}>
                                {p.category}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {isEditing ? (
                              <input
                                type="number"
                                value={p.quantity}
                                onChange={e => setEditData({ ...p, quantity: Number(e.target.value) })}
                                className="w-20 px-2 py-1 border rounded text-sm text-right"
                              />
                            ) : (
                              <span className={isLowStock ? 'text-red-600 font-semibold' : ''}>
                                {p.quantity}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right text-gray-500">
                            {isEditing ? (
                              <input
                                type="number"
                                value={p.minStock}
                                onChange={e => setEditData({ ...p, minStock: Number(e.target.value) })}
                                className="w-20 px-2 py-1 border rounded text-sm text-right"
                              />
                            ) : (
                              p.minStock
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {isEditing ? (
                              <input
                                type="number"
                                value={p.purchasePrice}
                                onChange={e => setEditData({ ...p, purchasePrice: Number(e.target.value) })}
                                className="w-28 px-2 py-1 border rounded text-sm text-right"
                              />
                            ) : (
                              formatAmount(p.purchasePrice)
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {isEditing ? (
                              <input
                                type="number"
                                value={p.sellingPrice}
                                onChange={e => setEditData({ ...p, sellingPrice: Number(e.target.value) })}
                                className="w-28 px-2 py-1 border rounded text-sm text-right"
                              />
                            ) : (
                              formatAmount(p.sellingPrice)
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className={`font-medium ${margin(p) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {margin(p).toFixed(1)}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {isEditing ? (
                              <input
                                type="text"
                                value={p.supplier || ''}
                                onChange={e => setEditData({ ...p, supplier: e.target.value })}
                                className="w-full px-2 py-1 border rounded text-sm"
                              />
                            ) : (
                              p.supplier || '—'
                            )}
                          </td>
                          <td className="px-4 py-3 text-gray-600 text-xs">
                            {isEditing ? (
                              <select
                                value={p.warehouseId || ''}
                                onChange={e => setEditData({ ...p, warehouseId: e.target.value })}
                                className="px-2 py-1 border rounded text-sm"
                              >
                                <option value="">—</option>
                                {warehouses.map(w => (
                                  <option key={w.id} value={w.id}>{w.name}</option>
                                ))}
                              </select>
                            ) : (
                              getWarehouseName(p.warehouseId)
                            )}
                          </td>
                          <td className="px-4 py-3 text-center">
                            {isEditing ? (
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={saveEdit}
                                  className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                  title="Enregistrer"
                                >
                                  <Save size={15} />
                                </button>
                                <button
                                  onClick={cancelEdit}
                                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Annuler"
                                >
                                  <X size={15} />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => startEdit(product)}
                                  className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                  title="Modifier"
                                >
                                  <Edit3 size={15} />
                                </button>
                                <button
                                  onClick={() => {
                                    if (window.confirm(`Supprimer le produit "${product.name}" ?`)) {
                                      deleteProduct(product.id);
                                    }
                                  }}
                                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Supprimer"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* =============== ENTREPOTS TAB =============== */}
        {activeTab === 'entrepots' && (
          <motion.div
            key="entrepots"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {warehouses.map(warehouse => {
              const warehouseProducts = products.filter(p => p.warehouseId === warehouse.id);
              return (
                <motion.div
                  key={warehouse.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                >
                  {/* Warehouse Header */}
                  <div className="p-5 border-b border-gray-100">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white">
                          <Warehouse size={20} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{warehouse.name}</h3>
                          <div className="flex items-center gap-1 text-gray-500 text-xs mt-0.5">
                            <MapPin size={12} />
                            {warehouse.location}
                          </div>
                        </div>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        warehouse.type === 'Stockage'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        {warehouse.type}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Layers size={14} />
                        Capacite: {warehouse.capacity}
                      </span>
                      <span className="flex items-center gap-1">
                        <Package size={14} />
                        {warehouseProducts.length} produit{warehouseProducts.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  {/* Warehouse Products */}
                  <div className="p-4">
                    {warehouseProducts.length === 0 ? (
                      <p className="text-center text-gray-400 text-sm py-6">Aucun produit dans cet entrepot</p>
                    ) : (
                      <div className="space-y-2">
                        {warehouseProducts.map(p => (
                          <div
                            key={p.id}
                            className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm ${
                              p.quantity < p.minStock ? 'bg-red-50 border border-red-100' : 'bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[p.category]}`}>
                                {p.category}
                              </span>
                              <span className="font-medium text-gray-800">{p.name}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className={`font-semibold ${p.quantity < p.minStock ? 'text-red-600' : 'text-gray-700'}`}>
                                {p.quantity} {p.unit}
                              </span>
                              {p.quantity < p.minStock && (
                                <AlertTriangle size={14} className="text-red-500" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* =============== ALERTES TAB =============== */}
        {activeTab === 'alertes' && (
          <motion.div
            key="alertes"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {lowStockProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                  <Package size={40} className="mb-3 opacity-40" />
                  <p className="text-sm font-medium">Aucune alerte de stock</p>
                  <p className="text-xs mt-1">Tous les produits sont au-dessus du seuil minimum</p>
                </div>
              ) : (
                <div>
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                    <AlertTriangle size={18} className="text-red-500" />
                    <h3 className="font-semibold text-gray-900">
                      {lowStockProducts.length} produit{lowStockProducts.length !== 1 ? 's' : ''} en stock bas
                    </h3>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {lowStockProducts.map(p => {
                      const deficit = p.minStock - p.quantity;
                      return (
                        <motion.div
                          key={p.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-red-50/30 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                              <ArrowDownCircle size={18} className="text-red-500" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{p.name}</p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                Code: {p.code} | Fournisseur: {p.supplier || '—'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-6 text-sm">
                            <div className="text-center">
                              <p className="text-xs text-gray-400 uppercase">Actuel</p>
                              <p className="font-bold text-red-600">{p.quantity}</p>
                            </div>
                            <div className="text-center">
                              <p className="text-xs text-gray-400 uppercase">Minimum</p>
                              <p className="font-semibold text-gray-700">{p.minStock}</p>
                            </div>
                            <div className="text-center">
                              <p className="text-xs text-gray-400 uppercase">Deficit</p>
                              <p className="font-bold text-red-600">-{deficit}</p>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =============== ADD PRODUCT MODAL =============== */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            >
              <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Ajouter un Produit</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="px-6 py-5 space-y-4">
                {/* Code */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Code Produit</label>
                  <input
                    type="text"
                    value={newProduct.code}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-500"
                  />
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom du Produit *</label>
                  <input
                    type="text"
                    value={newProduct.name}
                    onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                    placeholder="Ex: Ciment CPA 45"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Category + Unit */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Categorie</label>
                    <select
                      value={newProduct.category}
                      onChange={e => setNewProduct({ ...newProduct, category: e.target.value as ProductCategory })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {CATEGORIES.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Unite</label>
                    <input
                      type="text"
                      value={newProduct.unit}
                      onChange={e => setNewProduct({ ...newProduct, unit: e.target.value })}
                      placeholder="Tonne, Litre, Unité..."
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Quantity + Min Stock */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantite</label>
                    <input
                      type="number"
                      value={newProduct.quantity}
                      onChange={e => setNewProduct({ ...newProduct, quantity: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Stock Minimum</label>
                    <input
                      type="number"
                      value={newProduct.minStock}
                      onChange={e => setNewProduct({ ...newProduct, minStock: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Prices */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prix d'Achat (FCFA)</label>
                    <input
                      type="number"
                      value={newProduct.purchasePrice}
                      onChange={e => setNewProduct({ ...newProduct, purchasePrice: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prix de Vente (FCFA)</label>
                    <input
                      type="number"
                      value={newProduct.sellingPrice}
                      onChange={e => setNewProduct({ ...newProduct, sellingPrice: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Supplier */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fournisseur</label>
                  <input
                    type="text"
                    value={newProduct.supplier}
                    onChange={e => setNewProduct({ ...newProduct, supplier: e.target.value })}
                    placeholder="Nom du fournisseur"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Warehouse */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Entrepot</label>
                  <select
                    value={newProduct.warehouseId}
                    onChange={e => setNewProduct({ ...newProduct, warehouseId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-- Selectionner --</option>
                    {warehouses.map(w => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleAddProduct}
                  disabled={!newProduct.name.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus size={16} />
                  Ajouter
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StockModule;

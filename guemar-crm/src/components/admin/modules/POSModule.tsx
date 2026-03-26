import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart,
  Search,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  CheckCircle,
  Package,
  User,
  X,
  Printer,
} from 'lucide-react';
import { useData } from '../../../context/DataContext';
import { generateInvoicePDF } from '../../../lib/pdfExport';
import type { Product, Invoice, DocumentType } from '../../../types';

const formatAmount = (amount: number) =>
  new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';

interface CartItem {
  product: Product;
  quantity: number;
}

const PAYMENT_METHODS = [
  { value: 'especes' as const, label: 'Espèces' },
  { value: 'orange_money' as const, label: 'Orange Money' },
  { value: 'virement' as const, label: 'Virement' },
];

const DOC_TYPE_OPTIONS: { value: DocumentType; label: string; shortLabel: string; color: string; activeColor: string }[] = [
  { value: 'bon_commande', label: 'Bon de Commande', shortLabel: 'BC', color: 'bg-slate-50 text-slate-600 hover:bg-indigo-50', activeColor: 'bg-indigo-500 text-white shadow-sm' },
  { value: 'bon_livraison', label: 'Bon de Livraison', shortLabel: 'BL', color: 'bg-slate-50 text-slate-600 hover:bg-emerald-50', activeColor: 'bg-emerald-500 text-white shadow-sm' },
  { value: 'devis', label: 'Devis', shortLabel: 'Devis', color: 'bg-slate-50 text-slate-600 hover:bg-cyan-50', activeColor: 'bg-cyan-500 text-white shadow-sm' },
  { value: 'facture', label: 'Facture', shortLabel: 'Facture', color: 'bg-slate-50 text-slate-600 hover:bg-blue-50', activeColor: 'bg-blue-500 text-white shadow-sm' },
];

const DOC_TYPE_LABELS: Record<DocumentType, string> = {
  bon_commande: 'Bon de Commande',
  bon_livraison: 'Bon de Livraison',
  devis: 'Devis',
  facture: 'Facture',
};

function generateInvoiceNumber(docType: DocumentType): string {
  const year = new Date().getFullYear();
  const seq = String(Math.floor(Math.random() * 999) + 1).padStart(3, '0');
  const prefixes: Record<DocumentType, string> = {
    bon_commande: 'BC',
    bon_livraison: 'BL',
    devis: 'DEV',
    facture: 'POS',
  };
  return `${prefixes[docType]}-${year}-${seq}`;
}

const POSModule: React.FC = () => {
  const { products, clients, addInvoice, addTransaction, updateProduct } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'especes' | 'orange_money' | 'virement'>('especes');
  const [selectedClientId, setSelectedClientId] = useState<string>('comptoir');
  const [docType, setDocType] = useState<DocumentType>('facture');
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastInvoiceNumber, setLastInvoiceNumber] = useState('');
  const [lastInvoice, setLastInvoice] = useState<Invoice | null>(null);

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products;
    const q = searchQuery.toLowerCase();
    return products.filter(
      p => p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.sellingPrice * item.quantity, 0);
  }, [cart]);

  const cartItemCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.quantity) return prev;
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      if (product.quantity <= 0) return prev;
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart(prev => {
      return prev
        .map(item => {
          if (item.product.id !== productId) return item;
          const newQty = item.quantity + delta;
          if (newQty <= 0) return null;
          if (newQty > item.product.quantity) return item;
          return { ...item, quantity: newQty };
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const selectedClient = selectedClientId === 'comptoir'
    ? null
    : clients.find(c => c.id === selectedClientId);

  const handleFinalizeSale = () => {
    if (cart.length === 0) return;

    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const invoiceNumber = generateInvoiceNumber(docType);
    const invoiceId = `pos-${Date.now()}`;

    const items = cart.map((item, idx) => ({
      id: `pos-item-${Date.now()}-${idx}`,
      description: item.product.name,
      quantity: item.quantity,
      unitPrice: item.product.sellingPrice,
      total: item.product.sellingPrice * item.quantity,
      unit: item.product.unit,
    }));

    const subTotal = cartTotal;
    const taxRate = 0;
    const tax = 0;
    const total = subTotal;

    // Determine status and amountPaid based on docType
    const statusMap: Record<DocumentType, string> = {
      facture: 'paye',
      bon_livraison: 'livre',
      devis: 'brouillon',
      bon_commande: 'brouillon',
    };
    const status = statusMap[docType] as Invoice['status'];
    const amountPaid = docType === 'facture' ? total : 0;

    const invoiceData: Invoice = {
      id: invoiceId,
      number: invoiceNumber,
      type: docType,
      clientId: selectedClient?.id || 'comptoir',
      clientName: selectedClient?.name || 'Client comptoir',
      clientPhone: selectedClient?.phone,
      clientAddress: selectedClient?.address,
      date: dateStr,
      dueDate: dateStr,
      items,
      subTotal,
      taxRate,
      tax,
      total,
      amountPaid,
      status,
      paymentMethod: docType === 'facture' ? paymentMethod : undefined,
      paymentHistory: docType === 'facture'
        ? [
            {
              id: `pay-${Date.now()}`,
              date: dateStr,
              amount: total,
              method: paymentMethod,
              reference: invoiceNumber,
            },
          ]
        : [],
      linkedDocuments: [],
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    addInvoice(invoiceData);

    // Only create a transaction for facture type
    if (docType === 'facture') {
      addTransaction({
        id: `tr-${Date.now()}`,
        date: dateStr,
        description: `Vente POS - ${invoiceNumber} - ${selectedClient?.name || 'Client comptoir'}`,
        amount: total,
        type: 'Recette',
        category: 'Ventes',
        reference: invoiceId,
      });
    }

    // Update stock
    cart.forEach(cartItem => {
      const product = products.find(p => p.id === cartItem.product.id);
      if (product) {
        updateProduct({ ...product, quantity: Math.max(0, product.quantity - cartItem.quantity) });
      }
    });

    setLastInvoiceNumber(invoiceNumber);
    setLastInvoice(invoiceData);
    setCart([]);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 5000);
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
          <ShoppingCart className="w-6 h-6 text-amber-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Point de Vente</h2>
          <p className="text-sm text-slate-500">Vente rapide au comptoir</p>
        </div>
      </motion.div>

      {/* Success Banner */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3"
          >
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-emerald-800">
                {DOC_TYPE_LABELS[lastInvoice?.type || 'facture']} finalisé{lastInvoice?.type === 'facture' ? 'e' : ''} avec succès !
              </p>
              <p className="text-xs text-emerald-600">
                {lastInvoiceNumber} enregistré{lastInvoice?.type === 'facture' ? ' et transaction ajoutée' : ''}.
              </p>
            </div>
            {lastInvoice && (
              <button
                onClick={() => generateInvoicePDF(lastInvoice)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimer
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Product Grid */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher un produit (nom, code, catégorie)..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
            />
          </div>

          {/* Products Grid */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-100">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">Aucun produit trouvé</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredProducts.map(product => {
                const inCart = cart.find(item => item.product.id === product.id);
                const outOfStock = product.quantity <= 0;
                return (
                  <motion.div
                    key={product.id}
                    whileHover={{ scale: outOfStock ? 1 : 1.03 }}
                    whileTap={{ scale: outOfStock ? 1 : 0.97 }}
                    onClick={() => !outOfStock && addToCart(product)}
                    className={`bg-white rounded-2xl p-3 shadow-sm border transition-all cursor-pointer ${
                      outOfStock
                        ? 'border-slate-200 opacity-50 cursor-not-allowed'
                        : inCart
                          ? 'border-amber-300 ring-1 ring-amber-200'
                          : 'border-slate-100 hover:shadow-md hover:border-amber-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                        {product.category}
                      </span>
                      {inCart && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold">
                          x{inCart.quantity}
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-semibold text-slate-800 mb-1 truncate">{product.name}</h4>
                    <p className="text-xs text-slate-400 mb-2">{product.code}</p>
                    <p className="text-sm font-bold text-amber-700">{formatAmount(product.sellingPrice)}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Stock: {product.quantity} {product.unit}
                      {outOfStock && <span className="text-red-500 font-medium ml-1">- Rupture</span>}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Cart */}
        <div className="space-y-4">
          {/* Client Selector */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-slate-500" />
              <label className="text-sm font-medium text-slate-700">Client</label>
            </div>
            <select
              value={selectedClientId}
              onChange={e => setSelectedClientId(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-amber-400"
            >
              <option value="comptoir">Client comptoir (sans compte)</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>{client.name}</option>
              ))}
            </select>
          </div>

          {/* Cart Items */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-amber-600" />
                <h3 className="font-semibold text-slate-800">Panier</h3>
              </div>
              {cart.length > 0 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold">
                  {cartItemCount} article{cartItemCount > 1 ? 's' : ''}
                </span>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="p-8 text-center">
                <ShoppingCart className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-slate-400">Panier vide</p>
                <p className="text-xs text-slate-300 mt-1">Cliquez sur un produit pour l'ajouter</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {cart.map(item => (
                  <div key={item.product.id} className="p-3 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{item.product.name}</p>
                      <p className="text-xs text-slate-400">
                        {formatAmount(item.product.sellingPrice)} x {item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateCartQuantity(item.product.id, -1)}
                        className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-semibold text-slate-700 w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.product.id, 1)}
                        className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors ml-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-sm font-bold text-slate-800 w-28 text-right">
                      {formatAmount(item.product.sellingPrice * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Total */}
            {cart.length > 0 && (
              <div className="p-4 bg-slate-50 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">Total</span>
                  <span className="text-xl font-bold text-amber-800">{formatAmount(cartTotal)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Payment Section */}
          {cart.length > 0 && (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <CreditCard className="w-4 h-4 text-slate-500" />
                <label className="text-sm font-medium text-slate-700">Mode de paiement</label>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {PAYMENT_METHODS.map(method => (
                  <button
                    key={method.value}
                    onClick={() => setPaymentMethod(method.value)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                      paymentMethod === method.value
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {method.label}
                  </button>
                ))}
              </div>

              {/* Document Type Selector */}
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">Type de document</label>
                <div className="grid grid-cols-4 gap-2">
                  {DOC_TYPE_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setDocType(opt.value)}
                      className={`px-2 py-2.5 rounded-xl text-xs font-medium transition-all ${
                        docType === opt.value ? opt.activeColor : opt.color
                      }`}
                    >
                      {opt.shortLabel}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleFinalizeSale}
                className="w-full py-3 bg-emerald-500 text-white rounded-xl font-semibold hover:bg-emerald-600 transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                Finaliser la vente
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default POSModule;

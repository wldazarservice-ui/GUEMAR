import React, { useState, useMemo } from 'react';
import { useData } from '../../../context/DataContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Plus, X, Trash2, Send, Check, XCircle, Ban,
  CreditCard, Clock, Receipt, AlertTriangle, CheckCircle,
  Eye, Copy, Download, Truck, ShoppingCart, FileCheck,
  ChevronDown, ChevronUp, Search, Package, ArrowRight,
} from 'lucide-react';
import type { Invoice, InvoiceStatus, InvoiceItem, DocumentType } from '../../../types';
import { generateInvoicePDF, previewInvoicePDF } from '../../../lib/pdfExport';

const formatAmount = (amount: number) =>
  new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';

const STATUS_CONFIG: Record<InvoiceStatus, { label: string; bg: string; text: string }> = {
  brouillon: { label: 'Brouillon', bg: 'bg-gray-100', text: 'text-gray-700' },
  envoye: { label: 'Envoyé', bg: 'bg-blue-100', text: 'text-blue-700' },
  accepte: { label: 'Accepté', bg: 'bg-cyan-100', text: 'text-cyan-700' },
  refuse: { label: 'Refusé', bg: 'bg-red-100', text: 'text-red-700' },
  paye: { label: 'Payé', bg: 'bg-green-100', text: 'text-green-700' },
  partiellement_paye: { label: 'Part. payé', bg: 'bg-amber-100', text: 'text-amber-700' },
  annule: { label: 'Annulé', bg: 'bg-gray-100', text: 'text-gray-500' },
  en_retard: { label: 'En retard', bg: 'bg-red-100', text: 'text-red-700' },
  livre: { label: 'Livré', bg: 'bg-emerald-100', text: 'text-emerald-700' },
  valide: { label: 'Validé', bg: 'bg-indigo-100', text: 'text-indigo-700' },
};

const DOC_CONFIG: Record<DocumentType, { label: string; icon: any; color: string; prefix: string }> = {
  bon_commande: { label: 'Bon de Commande', icon: ShoppingCart, color: 'text-indigo-600', prefix: 'BC' },
  bon_livraison: { label: 'Bon de Livraison', icon: Truck, color: 'text-emerald-600', prefix: 'BL' },
  devis: { label: 'Devis', icon: FileCheck, color: 'text-cyan-600', prefix: 'DEV' },
  facture: { label: 'Facture', icon: Receipt, color: 'text-blue-600', prefix: 'FACT' },
};

const METHOD_LABELS: Record<string, string> = {
  especes: 'Espèces', virement: 'Virement', orange_money: 'Orange Money',
  cheque: 'Chèque', autre: 'Autre',
};

type FilterTab = 'tous' | 'bon_commande' | 'bon_livraison' | 'devis' | 'factures' | 'en_retard' | 'paye';

export default function InvoicesModule() {
  const { invoices, addInvoice, updateInvoice, deleteInvoice, clients } = useData();
  const [activeTab, setActiveTab] = useState<FilterTab>('tous');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Stats
  const stats = useMemo(() => {
    const bc = invoices.filter(i => i.type === 'bon_commande');
    const bl = invoices.filter(i => i.type === 'bon_livraison');
    const devis = invoices.filter(i => i.type === 'devis');
    const factures = invoices.filter(i => i.type === 'facture');
    const impaye = factures.filter(i => ['envoye', 'partiellement_paye', 'en_retard'].includes(i.status))
      .reduce((sum, i) => sum + (i.total - i.amountPaid), 0);
    const encaisse = factures.reduce((sum, i) => sum + i.amountPaid, 0);
    return { bc: bc.length, bl: bl.length, devis: devis.length, factures: factures.length, impaye, encaisse };
  }, [invoices]);

  // Filter
  const filtered = useMemo(() => {
    let list = [...invoices];
    if (activeTab === 'bon_commande') list = list.filter(i => i.type === 'bon_commande');
    else if (activeTab === 'bon_livraison') list = list.filter(i => i.type === 'bon_livraison');
    else if (activeTab === 'devis') list = list.filter(i => i.type === 'devis');
    else if (activeTab === 'factures') list = list.filter(i => i.type === 'facture');
    else if (activeTab === 'en_retard') list = list.filter(i => i.status === 'en_retard');
    else if (activeTab === 'paye') list = list.filter(i => i.status === 'paye');

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(i =>
        i.number.toLowerCase().includes(q) ||
        i.clientName.toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => b.date.localeCompare(a.date));
  }, [invoices, activeTab, search]);

  const tabs: { key: FilterTab; label: string; count: number }[] = [
    { key: 'tous', label: 'Tous', count: invoices.length },
    { key: 'bon_commande', label: 'BC', count: stats.bc },
    { key: 'bon_livraison', label: 'BL', count: stats.bl },
    { key: 'devis', label: 'Devis', count: stats.devis },
    { key: 'factures', label: 'Factures', count: stats.factures },
    { key: 'en_retard', label: 'En retard', count: invoices.filter(i => i.status === 'en_retard').length },
    { key: 'paye', label: 'Payé', count: invoices.filter(i => i.status === 'paye').length },
  ];

  // --- Detail View ---
  if (selectedInvoice) {
    return <InvoiceDetail invoice={selectedInvoice} onBack={() => setSelectedInvoice(null)} onUpdate={updateInvoice} onDelete={deleteInvoice} invoices={invoices} addInvoice={addInvoice} />;
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Bons Commande', value: stats.bc, icon: ShoppingCart, gradient: 'from-indigo-500 to-indigo-600' },
          { label: 'Bons Livraison', value: stats.bl, icon: Truck, gradient: 'from-emerald-500 to-emerald-600' },
          { label: 'Devis', value: stats.devis, icon: FileCheck, gradient: 'from-cyan-500 to-cyan-600' },
          { label: 'Factures', value: stats.factures, icon: Receipt, gradient: 'from-blue-500 to-blue-600' },
          { label: 'Impayé', value: formatAmount(stats.impaye), icon: AlertTriangle, gradient: 'from-red-500 to-red-600' },
          { label: 'Encaissé', value: formatAmount(stats.encaisse), icon: CheckCircle, gradient: 'from-green-500 to-green-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center mb-2`}>
              <s.icon className="w-4 h-4 text-white" />
            </div>
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className="text-lg font-bold text-slate-800">{typeof s.value === 'number' ? s.value : s.value}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex gap-1 overflow-x-auto pb-1">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${activeTab === t.key ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {t.label} <span className="ml-1 opacity-75">({t.count})</span>
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm w-full md:w-60 focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
        <button onClick={() => setShowCreate(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouveau Document
        </button>
      </div>

      {/* List */}
      <div className="space-y-2">
        {filtered.map(inv => {
          const cfg = DOC_CONFIG[inv.type];
          const st = STATUS_CONFIG[inv.status];
          const Icon = cfg.icon;
          const isExpanded = expandedId === inv.id;
          const remaining = inv.total - inv.amountPaid;

          return (
            <div key={inv.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-50 transition-colors"
                onClick={() => setExpandedId(isExpanded ? null : inv.id)}>
                <div className={`w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center ${cfg.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-800">{inv.number}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${st.bg} ${st.text}`}>{st.label}</span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">{inv.clientName} • {cfg.label}</p>
                </div>
                <div className="text-right hidden md:block">
                  <p className="font-bold text-sm text-slate-800">{formatAmount(inv.total)}</p>
                  {inv.type === 'facture' && remaining > 0 && (
                    <p className="text-xs text-red-500">Reste: {formatAmount(remaining)}</p>
                  )}
                </div>
                <p className="text-xs text-slate-400 hidden sm:block">{inv.date}</p>
                {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} className="border-t border-slate-100">
                    <div className="p-4 space-y-3">
                      {/* Items */}
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="text-slate-500 border-b border-slate-100">
                            <th className="text-left py-1">Description</th>
                            <th className="text-center py-1">Qté</th>
                            <th className="text-right py-1">PU</th>
                            <th className="text-right py-1">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {inv.items.map(item => (
                            <tr key={item.id} className="border-b border-slate-50">
                              <td className="py-1.5">{item.description}</td>
                              <td className="text-center">{item.quantity}</td>
                              <td className="text-right">{formatAmount(item.unitPrice)}</td>
                              <td className="text-right font-medium">{formatAmount(item.total)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      <div className="flex items-center justify-between pt-2">
                        <div className="flex gap-2">
                          <button onClick={() => setSelectedInvoice(inv)}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium hover:bg-slate-200 flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" /> Détails
                          </button>
                          <button onClick={() => previewInvoicePDF(inv)}
                            className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium hover:bg-blue-100 flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" /> Aperçu PDF
                          </button>
                          <button onClick={() => generateInvoicePDF(inv)}
                            className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 flex items-center gap-1">
                            <Download className="w-3.5 h-3.5" /> PDF
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-500">Sous-total: {formatAmount(inv.subTotal)}</p>
                          {inv.taxRate > 0 && <p className="text-xs text-slate-500">TVA {inv.taxRate}%: {formatAmount(inv.tax)}</p>}
                          <p className="text-sm font-bold text-slate-800">Total: {formatAmount(inv.total)}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Aucun document trouvé</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreate && <CreateDocumentModal onClose={() => setShowCreate(false)} clients={clients} addInvoice={addInvoice} invoices={invoices} />}
      </AnimatePresence>
    </motion.div>
  );
}

// ==========================================
// CREATE DOCUMENT MODAL
// ==========================================
function CreateDocumentModal({ onClose, clients, addInvoice, invoices }: {
  onClose: () => void; clients: any[]; addInvoice: (i: Invoice) => void; invoices: Invoice[];
}) {
  const { products } = useData();
  const [docType, setDocType] = useState<DocumentType>('facture');
  const [clientId, setClientId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderReference, setOrderReference] = useState('');
  const [taxRate, setTaxRate] = useState(18);
  const [paymentMethod, setPaymentMethod] = useState<'especes' | 'orange_money' | 'virement'>('especes');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: `it-${Date.now()}`, description: '', quantity: 1, unitPrice: 0, total: 0 },
  ]);
  // Track which item lines use product selection vs free text (keyed by item id)
  const [itemModes, setItemModes] = useState<Record<string, 'product' | 'libre'>>({});
  // Track product search text per item for filtering the dropdown
  const [productSearch, setProductSearch] = useState<Record<string, string>>({});
  // Track which item's product dropdown is open
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const getItemMode = (itemId: string) => itemModes[itemId] || 'libre';

  const toggleItemMode = (itemId: string) => {
    setItemModes(prev => ({ ...prev, [itemId]: prev[itemId] === 'product' ? 'libre' : 'product' }));
    setProductSearch(prev => ({ ...prev, [itemId]: '' }));
    setOpenDropdown(null);
  };

  const selectProduct = (index: number, product: typeof products[0]) => {
    const updated = [...items];
    updated[index].description = product.name;
    updated[index].unitPrice = product.sellingPrice;
    updated[index].total = updated[index].quantity * product.sellingPrice;
    // Store unit info in description if available
    if (product.unit) {
      updated[index].description = `${product.name} (${product.unit})`;
    }
    setItems(updated);
    setOpenDropdown(null);
    setProductSearch(prev => ({ ...prev, [items[index].id]: '' }));
  };

  const client = clients.find(c => c.id === clientId);

  const addItem = () => {
    const newId = `it-${Date.now()}`;
    setItems([...items, { id: newId, description: '', quantity: 1, unitPrice: 0, total: 0 }]);
  };

  const updateItem = (index: number, field: string, value: any) => {
    const updated = [...items];
    (updated[index] as any)[field] = value;
    if (field === 'quantity' || field === 'unitPrice') {
      updated[index].total = updated[index].quantity * updated[index].unitPrice;
    }
    setItems(updated);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) setItems(items.filter((_, i) => i !== index));
  };

  const subTotal = items.reduce((sum, i) => sum + i.total, 0);
  const showTax = docType === 'facture' || docType === 'devis';
  const tax = showTax ? Math.round(subTotal * taxRate / 100) : 0;
  const total = subTotal + tax;

  const prefixes: Record<DocumentType, string> = { bon_commande: 'BC', bon_livraison: 'BL', devis: 'DEV', facture: 'FACT' };

  const generateNumber = () => {
    const year = new Date().getFullYear();
    const prefix = prefixes[docType];
    const existing = invoices.filter(i => i.type === docType).length;
    return `${prefix}-${year}-${String(existing + 1).padStart(3, '0')}`;
  };

  // BC existants pour référence BL
  const existingBCs = invoices.filter(i => i.type === 'bon_commande');

  const handleSubmit = () => {
    if (!clientId || items.every(i => !i.description)) return;

    const invoice: Invoice = {
      id: `doc-${Date.now()}`,
      number: generateNumber(),
      type: docType,
      clientId,
      clientName: client?.name || '',
      clientPhone: client?.phone,
      clientAddress: client?.address ? `${client.address}${client.city ? ', ' + client.city : ''}` : undefined,
      date,
      dueDate: dueDate || date,
      deliveryDate: deliveryDate || undefined,
      deliveryAddress: deliveryAddress || undefined,
      orderReference: orderReference || undefined,
      items: items.filter(i => i.description),
      subTotal,
      taxRate: showTax ? taxRate : 0,
      tax,
      total,
      amountPaid: 0,
      status: 'brouillon',
      notes: notes || undefined,
      paymentMethod: (docType === 'facture' || docType === 'devis') ? paymentMethod : undefined,
      paymentHistory: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addInvoice(invoice);
    onClose();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 overflow-y-auto py-8" onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-3xl mx-4" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">Nouveau Document</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Type selector */}
          <div>
            <label className="text-sm font-medium text-slate-700 mb-2 block">Type de document</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {(Object.keys(DOC_CONFIG) as DocumentType[]).map(type => {
                const cfg = DOC_CONFIG[type];
                const Icon = cfg.icon;
                return (
                  <button key={type} onClick={() => setDocType(type)}
                    className={`p-3 rounded-xl border-2 text-sm font-medium flex flex-col items-center gap-1 transition-colors ${docType === type ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>
                    <Icon className="w-5 h-5" />
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Client + Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Client</label>
              <select value={clientId} onChange={e => setClientId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                <option value="">Sélectionner un client</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}{c.company ? ` (${c.company})` : ''}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
          </div>

          {/* Dates supplémentaires */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(docType === 'facture' || docType === 'devis') && (
              <div>
                <label className="text-sm font-medium text-slate-700">Échéance</label>
                <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </div>
            )}
            {(docType === 'bon_livraison' || docType === 'bon_commande') && (
              <>
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    {docType === 'bon_livraison' ? 'Date de livraison' : 'Date de livraison souhaitée'}
                  </label>
                  <input type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    {docType === 'bon_livraison' ? 'Adresse de livraison' : 'Lieu de livraison'}
                  </label>
                  <input type="text" value={deliveryAddress} onChange={e => setDeliveryAddress(e.target.value)}
                    placeholder="Adresse..." className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
              </>
            )}
            {docType === 'bon_livraison' && (
              <div>
                <label className="text-sm font-medium text-slate-700">Réf. Bon de Commande</label>
                <select value={orderReference} onChange={e => setOrderReference(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                  <option value="">Aucun</option>
                  {existingBCs.map(bc => <option key={bc.id} value={bc.number}>{bc.number} - {bc.clientName}</option>)}
                </select>
              </div>
            )}
          </div>

          {/* Articles */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-700">Articles / Lignes</label>
              <button onClick={addItem} className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Ajouter
              </button>
            </div>
            <div className="space-y-3">
              {items.map((item, idx) => {
                const mode = getItemMode(item.id);
                const searchText = (productSearch[item.id] || '').toLowerCase();
                const filteredProducts = products.filter(p =>
                  p.name.toLowerCase().includes(searchText) ||
                  (p.code && p.code.toLowerCase().includes(searchText)) ||
                  (p.category && p.category.toLowerCase().includes(searchText))
                );

                return (
                  <div key={item.id} className="space-y-1">
                    <div className="grid grid-cols-12 gap-2 items-center">
                      {/* Description: product dropdown or free text */}
                      <div className="col-span-5 relative">
                        <div className="flex items-center gap-1 mb-1">
                          <button
                            type="button"
                            onClick={() => toggleItemMode(item.id)}
                            className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium transition-colors ${
                              mode === 'product'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {mode === 'product' ? '📦 Produit' : '✏️ Libre'}
                          </button>
                        </div>
                        {mode === 'product' ? (
                          <div className="relative">
                            <div className="flex items-center">
                              <Package className="absolute left-2 w-3.5 h-3.5 text-slate-400" />
                              <input
                                type="text"
                                placeholder="Rechercher un produit..."
                                value={openDropdown === item.id ? (productSearch[item.id] || '') : item.description}
                                onFocus={() => {
                                  setOpenDropdown(item.id);
                                  setProductSearch(prev => ({ ...prev, [item.id]: '' }));
                                }}
                                onChange={e => {
                                  setProductSearch(prev => ({ ...prev, [item.id]: e.target.value }));
                                  setOpenDropdown(item.id);
                                }}
                                className="w-full rounded-lg border border-blue-200 pl-7 pr-2 py-1.5 text-sm bg-blue-50/50 focus:ring-2 focus:ring-blue-300 focus:border-transparent"
                              />
                            </div>
                            {openDropdown === item.id && (
                              <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white rounded-lg border border-slate-200 shadow-lg max-h-48 overflow-y-auto">
                                {filteredProducts.length === 0 ? (
                                  <div className="px-3 py-2 text-xs text-slate-400">Aucun produit trouvé</div>
                                ) : (
                                  filteredProducts.map(p => (
                                    <button
                                      key={p.id}
                                      type="button"
                                      onClick={() => selectProduct(idx, p)}
                                      className="w-full text-left px-3 py-2 hover:bg-blue-50 transition-colors border-b border-slate-50 last:border-0"
                                    >
                                      <div className="flex items-center justify-between">
                                        <div>
                                          <span className="text-sm font-medium text-slate-800">{p.name}</span>
                                          {p.code && <span className="ml-2 text-[10px] text-slate-400">{p.code}</span>}
                                        </div>
                                        <span className="text-xs font-medium text-blue-600">{formatAmount(p.sellingPrice)}</span>
                                      </div>
                                      <div className="text-[10px] text-slate-400">
                                        {p.category && <span>{p.category}</span>}
                                        {p.unit && <span className="ml-2">Unité: {p.unit}</span>}
                                      </div>
                                    </button>
                                  ))
                                )}
                              </div>
                            )}
                          </div>
                        ) : (
                          <input type="text" placeholder="Description" value={item.description}
                            onChange={e => updateItem(idx, 'description', e.target.value)}
                            className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm" />
                        )}
                      </div>
                      <input type="number" placeholder="Qté" value={item.quantity || ''}
                        onChange={e => updateItem(idx, 'quantity', Number(e.target.value))}
                        className="col-span-2 rounded-lg border border-slate-200 px-2 py-1.5 text-sm text-center" />
                      <input type="number" placeholder="Prix" value={item.unitPrice || ''}
                        onChange={e => updateItem(idx, 'unitPrice', Number(e.target.value))}
                        className="col-span-2 rounded-lg border border-slate-200 px-2 py-1.5 text-sm text-right" />
                      <span className="col-span-2 text-sm font-medium text-right text-slate-700">
                        {formatAmount(item.total)}
                      </span>
                      <button onClick={() => removeItem(idx)} className="col-span-1 text-red-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TVA + Mode paiement */}
          {showTax && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-700">TVA (%)</label>
                <input type="number" value={taxRate} onChange={e => setTaxRate(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Mode de paiement</label>
                <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as any)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                  <option value="especes">Espèces</option>
                  <option value="orange_money">Orange Money (73727777)</option>
                  <option value="virement">Virement bancaire</option>
                </select>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="text-sm font-medium text-slate-700">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="Notes optionnelles..." />
          </div>

          {/* Totaux */}
          <div className="bg-slate-50 rounded-xl p-4 space-y-1 text-right">
            <p className="text-sm text-slate-600">Sous-total: <span className="font-medium">{formatAmount(subTotal)}</span></p>
            {showTax && <p className="text-sm text-slate-600">TVA ({taxRate}%): <span className="font-medium">{formatAmount(tax)}</span></p>}
            <p className="text-lg font-bold text-blue-700">Total: {formatAmount(total)}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="p-5 border-t border-slate-100 flex gap-3 justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-100">Annuler</button>
          <button onClick={handleSubmit} disabled={!clientId}
            className="px-6 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Créer {DOC_CONFIG[docType].label}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ==========================================
// INVOICE DETAIL VIEW
// ==========================================
function InvoiceDetail({ invoice, onBack, onUpdate, onDelete, invoices, addInvoice }: {
  invoice: Invoice; onBack: () => void; onUpdate: (i: Invoice) => void; onDelete: (id: string) => void; invoices: Invoice[]; addInvoice: (i: Invoice) => void;
}) {
  const [showPayment, setShowPayment] = useState(false);
  const [payAmount, setPayAmount] = useState(0);
  const [payMethod, setPayMethod] = useState<'especes' | 'virement' | 'orange_money' | 'cheque' | 'autre'>('especes');
  const [payRef, setPayRef] = useState('');
  const [payNote, setPayNote] = useState('');

  const cfg = DOC_CONFIG[invoice.type];
  const st = STATUS_CONFIG[invoice.status];
  const Icon = cfg.icon;
  const remaining = invoice.total - invoice.amountPaid;

  const addPayment = () => {
    if (payAmount <= 0) return;
    const newAmountPaid = invoice.amountPaid + payAmount;
    const newStatus: InvoiceStatus = newAmountPaid >= invoice.total ? 'paye' : 'partiellement_paye';
    const updated: Invoice = {
      ...invoice,
      amountPaid: newAmountPaid,
      status: newStatus,
      paymentHistory: [
        ...invoice.paymentHistory,
        { id: `pay-${Date.now()}`, date: new Date().toISOString().slice(0, 10), amount: payAmount, method: payMethod, reference: payRef || undefined, note: payNote || undefined },
      ],
      updatedAt: new Date().toISOString(),
    };
    onUpdate(updated);
    setShowPayment(false);
    setPayAmount(0);
    setPayRef('');
    setPayNote('');
  };

  const changeStatus = (status: InvoiceStatus) => {
    onUpdate({ ...invoice, status, updatedAt: new Date().toISOString() });
  };

  // Convertir Devis → Facture ou BC → BL
  const convertDocument = (targetType: DocumentType) => {
    const prefixes: Record<DocumentType, string> = { bon_commande: 'BC', bon_livraison: 'BL', devis: 'DEV', facture: 'FACT' };
    const year = new Date().getFullYear();
    const prefix = prefixes[targetType];
    const count = invoices.filter(i => i.type === targetType).length;
    const newNumber = `${prefix}-${year}-${String(count + 1).padStart(3, '0')}`;

    const newDoc: Invoice = {
      ...invoice,
      id: `doc-${Date.now()}`,
      number: newNumber,
      type: targetType,
      status: 'brouillon',
      amountPaid: 0,
      paymentHistory: [],
      orderReference: targetType === 'bon_livraison' ? invoice.number : invoice.orderReference,
      linkedDocuments: [
        ...(invoice.linkedDocuments || []),
        { type: invoice.type, id: invoice.id, number: invoice.number },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addInvoice(newDoc);
    // Mettre à jour le doc source
    onUpdate({
      ...invoice,
      linkedDocuments: [
        ...(invoice.linkedDocuments || []),
        { type: targetType, id: newDoc.id, number: newDoc.number },
      ],
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 rounded-xl hover:bg-slate-100">
          <ArrowRight className="w-5 h-5 text-slate-400 rotate-180" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <Icon className={`w-6 h-6 ${cfg.color}`} />
            <h2 className="text-xl font-bold text-slate-800">{cfg.label} {invoice.number}</h2>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${st.bg} ${st.text}`}>{st.label}</span>
          </div>
          <p className="text-sm text-slate-500 mt-1">{invoice.clientName} • Créé le {invoice.date}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => previewInvoicePDF(invoice)}
            className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm hover:bg-slate-200 flex items-center gap-1">
            <Eye className="w-4 h-4" /> Aperçu
          </button>
          <button onClick={() => generateInvoicePDF(invoice)}
            className="px-3 py-2 rounded-xl bg-blue-600 text-white text-sm hover:bg-blue-700 flex items-center gap-1">
            <Download className="w-4 h-4" /> Télécharger PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-4">
          {/* Info cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white rounded-xl p-3 border border-slate-100">
              <p className="text-xs text-slate-500">Date</p>
              <p className="text-sm font-semibold">{invoice.date}</p>
            </div>
            <div className="bg-white rounded-xl p-3 border border-slate-100">
              <p className="text-xs text-slate-500">{invoice.type === 'facture' || invoice.type === 'devis' ? 'Échéance' : 'Livraison'}</p>
              <p className="text-sm font-semibold">{invoice.dueDate || invoice.deliveryDate || '—'}</p>
            </div>
            <div className="bg-white rounded-xl p-3 border border-slate-100">
              <p className="text-xs text-slate-500">Total</p>
              <p className="text-sm font-bold text-blue-700">{formatAmount(invoice.total)}</p>
            </div>
            {invoice.type === 'facture' && (
              <div className="bg-white rounded-xl p-3 border border-slate-100">
                <p className="text-xs text-slate-500">Reste à payer</p>
                <p className={`text-sm font-bold ${remaining > 0 ? 'text-red-600' : 'text-green-600'}`}>{formatAmount(remaining)}</p>
              </div>
            )}
          </div>

          {/* Items table */}
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
            <div className="p-4 border-b border-slate-100">
              <h3 className="font-semibold text-sm text-slate-800">Articles</h3>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-blue-600 text-white text-xs">
                <tr>
                  <th className="text-left py-2.5 px-4">DESCRIPTION</th>
                  <th className="text-center py-2.5 px-3">PRIX</th>
                  <th className="text-center py-2.5 px-3">QUANTITÉ</th>
                  <th className="text-right py-2.5 px-4">TOTAL</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, idx) => (
                  <tr key={item.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="py-2.5 px-4">{item.description}</td>
                    <td className="text-center px-3">{formatAmount(item.unitPrice)}</td>
                    <td className="text-center px-3">{item.quantity}{item.unit ? ` ${item.unit}` : ''}</td>
                    <td className="text-right px-4 font-medium">{formatAmount(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="p-4 border-t border-slate-100 text-right space-y-1">
              <p className="text-sm text-slate-600">Sous-total: <span className="font-medium">{formatAmount(invoice.subTotal)}</span></p>
              {invoice.taxRate > 0 && (
                <p className="text-sm text-slate-600">TVA ({invoice.taxRate}%): <span className="font-medium">{formatAmount(invoice.tax)}</span></p>
              )}
              <div className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg mt-1">
                <span className="font-bold">TOTAL : {formatAmount(invoice.total)}</span>
              </div>
            </div>
          </div>

          {/* Payment history (facture only) */}
          {invoice.type === 'facture' && invoice.paymentHistory.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 p-4">
              <h3 className="font-semibold text-sm text-slate-800 mb-3">Historique des paiements</h3>
              <div className="space-y-2">
                {invoice.paymentHistory.map(p => (
                  <div key={p.id} className="flex items-center gap-3 p-2 rounded-lg bg-green-50">
                    <CreditCard className="w-4 h-4 text-green-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">{formatAmount(p.amount)}</p>
                      <p className="text-xs text-slate-500">{METHOD_LABELS[p.method]} {p.reference ? `• ${p.reference}` : ''}</p>
                    </div>
                    <p className="text-xs text-slate-400">{p.date}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Linked documents */}
          {invoice.linkedDocuments && invoice.linkedDocuments.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 p-4">
              <h3 className="font-semibold text-sm text-slate-800 mb-3">Documents liés</h3>
              <div className="flex gap-2 flex-wrap">
                {invoice.linkedDocuments.map(ld => {
                  const ldCfg = DOC_CONFIG[ld.type];
                  const LdIcon = ldCfg.icon;
                  return (
                    <div key={ld.id} className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg">
                      <LdIcon className={`w-4 h-4 ${ldCfg.color}`} />
                      <span className="text-sm font-medium">{ld.number}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Notes */}
          {invoice.notes && (
            <div className="bg-white rounded-2xl border border-slate-100 p-4">
              <h3 className="font-semibold text-sm text-slate-800 mb-2">Notes</h3>
              <p className="text-sm text-slate-600">{invoice.notes}</p>
            </div>
          )}
        </div>

        {/* Sidebar actions */}
        <div className="space-y-4">
          {/* Status actions */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 space-y-2">
            <h3 className="font-semibold text-sm text-slate-800 mb-3">Actions</h3>

            {invoice.status === 'brouillon' && (
              <button onClick={() => changeStatus('envoye')}
                className="w-full py-2 rounded-xl bg-blue-50 text-blue-700 text-sm font-medium hover:bg-blue-100 flex items-center justify-center gap-2">
                <Send className="w-4 h-4" /> Envoyer
              </button>
            )}

            {invoice.status === 'envoye' && invoice.type === 'devis' && (
              <>
                <button onClick={() => changeStatus('accepte')}
                  className="w-full py-2 rounded-xl bg-green-50 text-green-700 text-sm font-medium hover:bg-green-100 flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" /> Accepter
                </button>
                <button onClick={() => changeStatus('refuse')}
                  className="w-full py-2 rounded-xl bg-red-50 text-red-700 text-sm font-medium hover:bg-red-100 flex items-center justify-center gap-2">
                  <XCircle className="w-4 h-4" /> Refuser
                </button>
              </>
            )}

            {invoice.status === 'envoye' && invoice.type === 'bon_commande' && (
              <button onClick={() => changeStatus('valide')}
                className="w-full py-2 rounded-xl bg-indigo-50 text-indigo-700 text-sm font-medium hover:bg-indigo-100 flex items-center justify-center gap-2">
                <Check className="w-4 h-4" /> Valider
              </button>
            )}

            {invoice.type === 'bon_livraison' && invoice.status !== 'livre' && invoice.status !== 'annule' && (
              <button onClick={() => changeStatus('livre')}
                className="w-full py-2 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-medium hover:bg-emerald-100 flex items-center justify-center gap-2">
                <Package className="w-4 h-4" /> Marquer Livré
              </button>
            )}

            {invoice.type === 'facture' && remaining > 0 && invoice.status !== 'annule' && (
              <button onClick={() => { setPayAmount(remaining); setShowPayment(true); }}
                className="w-full py-2 rounded-xl bg-green-50 text-green-700 text-sm font-medium hover:bg-green-100 flex items-center justify-center gap-2">
                <CreditCard className="w-4 h-4" /> Enregistrer Paiement
              </button>
            )}

            {invoice.status !== 'annule' && invoice.status !== 'paye' && (
              <button onClick={() => changeStatus('annule')}
                className="w-full py-2 rounded-xl bg-gray-50 text-gray-500 text-sm font-medium hover:bg-gray-100 flex items-center justify-center gap-2">
                <Ban className="w-4 h-4" /> Annuler
              </button>
            )}

            <button onClick={() => {
              if (window.confirm(`Supprimer ${DOC_CONFIG[invoice.type].label} ${invoice.number} ?`)) {
                onDelete(invoice.id);
                onBack();
              }
            }}
              className="w-full py-2 rounded-xl bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 flex items-center justify-center gap-2">
              <Trash2 className="w-4 h-4" /> Supprimer
            </button>

            {/* Conversion */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              {invoice.type === 'devis' && (invoice.status === 'accepte' || invoice.status === 'envoye') && (
                <button onClick={() => convertDocument('facture')}
                  className="w-full py-2 rounded-xl bg-amber-50 text-amber-700 text-sm font-medium hover:bg-amber-100 flex items-center justify-center gap-2">
                  <ArrowRight className="w-4 h-4" /> Convertir en Facture
                </button>
              )}
              {invoice.type === 'bon_commande' && (invoice.status === 'valide' || invoice.status === 'envoye') && (
                <button onClick={() => convertDocument('bon_livraison')}
                  className="w-full py-2 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-medium hover:bg-emerald-100 flex items-center justify-center gap-2">
                  <Truck className="w-4 h-4" /> Créer Bon de Livraison
                </button>
              )}
              {invoice.type === 'bon_commande' && (
                <button onClick={() => convertDocument('facture')}
                  className="w-full py-2 rounded-xl bg-blue-50 text-blue-700 text-sm font-medium hover:bg-blue-100 flex items-center justify-center gap-2">
                  <Receipt className="w-4 h-4" /> Créer Facture
                </button>
              )}
              {invoice.type === 'bon_livraison' && (
                <button onClick={() => convertDocument('facture')}
                  className="w-full py-2 rounded-xl bg-blue-50 text-blue-700 text-sm font-medium hover:bg-blue-100 flex items-center justify-center gap-2">
                  <Receipt className="w-4 h-4" /> Créer Facture
                </button>
              )}
            </div>
          </div>

          {/* Client info */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4">
            <h3 className="font-semibold text-sm text-slate-800 mb-3">Client</h3>
            <p className="text-sm font-medium text-slate-700">{invoice.clientName}</p>
            {invoice.clientPhone && <p className="text-xs text-slate-500 mt-1">{invoice.clientPhone}</p>}
            {invoice.clientAddress && <p className="text-xs text-slate-500">{invoice.clientAddress}</p>}
            {invoice.clientNIF && <p className="text-xs text-slate-500">NIF: {invoice.clientNIF}</p>}
          </div>

          {/* Payment method */}
          {invoice.paymentMethod && (
            <div className="bg-white rounded-2xl border border-slate-100 p-4">
              <h3 className="font-semibold text-sm text-slate-800 mb-2">Mode de paiement</h3>
              <p className="text-sm text-slate-600">{METHOD_LABELS[invoice.paymentMethod]}</p>
              {invoice.paymentMethod === 'orange_money' && (
                <p className="text-xs text-orange-600 font-medium mt-1">N° 73 72 77 77</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Payment modal */}
      <AnimatePresence>
        {showPayment && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowPayment(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-5" onClick={e => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-slate-800 mb-4">Enregistrer un paiement</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-slate-600">Montant</label>
                  <input type="number" value={payAmount} onChange={e => setPayAmount(Number(e.target.value))}
                    max={remaining} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  <p className="text-xs text-slate-400 mt-1">Reste dû: {formatAmount(remaining)}</p>
                </div>
                <div>
                  <label className="text-sm text-slate-600">Méthode</label>
                  <select value={payMethod} onChange={e => setPayMethod(e.target.value as any)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                    <option value="especes">Espèces</option>
                    <option value="orange_money">Orange Money</option>
                    <option value="virement">Virement</option>
                    <option value="cheque">Chèque</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-slate-600">Référence</label>
                  <input type="text" value={payRef} onChange={e => setPayRef(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="N° virement, reçu..." />
                </div>
                <div>
                  <label className="text-sm text-slate-600">Note</label>
                  <input type="text" value={payNote} onChange={e => setPayNote(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={() => setShowPayment(false)} className="flex-1 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-100">Annuler</button>
                <button onClick={addPayment} className="flex-1 py-2 rounded-xl bg-green-600 text-white text-sm font-medium hover:bg-green-700">
                  Confirmer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

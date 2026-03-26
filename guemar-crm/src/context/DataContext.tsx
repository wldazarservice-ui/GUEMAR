import { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from 'react';
import {
  collection, doc, onSnapshot, setDoc, deleteDoc, updateDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';
import type {
  Client, Deal, Product, Property, Warehouse,
  Invoice, Vehicle, Transaction, Notification, Ticket
} from '../types';

// --- DEMO DATA (fallback si Firestore vide) ---
const DEMO_CLIENTS: Client[] = [];
const DEMO_DEALS: Deal[] = [];
const DEMO_PRODUCTS: Product[] = [];
const DEMO_PROPERTIES: Property[] = [];
const DEMO_WAREHOUSES: Warehouse[] = [];
const DEMO_INVOICES: Invoice[] = [];
const DEMO_VEHICLES: Vehicle[] = [];
const DEMO_TRANSACTIONS: Transaction[] = [];
const DEMO_NOTIFICATIONS: Notification[] = [];
const DEMO_TICKETS: Ticket[] = [];

// --- CONTEXT ---
interface DataContextType {
  clients: Client[];
  addClient: (client: Client) => void;
  updateClient: (client: Client) => void;
  deleteClient: (id: string) => void;
  deals: Deal[];
  addDeal: (deal: Deal) => void;
  updateDeal: (deal: Deal) => void;
  deleteDeal: (id: string) => void;
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  properties: Property[];
  addProperty: (property: Property) => void;
  updateProperty: (property: Property) => void;
  deleteProperty: (id: string) => void;
  warehouses: Warehouse[];
  invoices: Invoice[];
  addInvoice: (invoice: Invoice) => void;
  updateInvoice: (invoice: Invoice) => void;
  deleteInvoice: (id: string) => void;
  vehicles: Vehicle[];
  addVehicle: (vehicle: Vehicle) => void;
  updateVehicle: (vehicle: Vehicle) => void;
  transactions: Transaction[];
  addTransaction: (transaction: Transaction) => void;
  updateTransaction: (transaction: Transaction) => void;
  deleteTransaction: (id: string) => void;
  tickets: Ticket[];
  addTicket: (ticket: Ticket) => void;
  updateTicket: (ticket: Ticket) => void;
  deleteTicket: (id: string) => void;
  notifications: Notification[];
  markNotificationRead: (id: string) => void;
  addNotification: (notification: Notification) => void;
  unreadCount: number;
  firestoreConnected: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Helpers pour localStorage (fallback)
function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(`guemar_${key}`);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, data: T) {
  localStorage.setItem(`guemar_${key}`, JSON.stringify(data));
}

export function DataProvider({ children }: { children: ReactNode }) {
  const { firebaseUser } = useAuth();
  const [clients, setClients] = useState<Client[]>(() => loadFromStorage('clients', DEMO_CLIENTS));
  const [deals, setDeals] = useState<Deal[]>(() => loadFromStorage('deals', DEMO_DEALS));
  const [products, setProducts] = useState<Product[]>(() => loadFromStorage('products', DEMO_PRODUCTS));
  const [properties, setProperties] = useState<Property[]>(() => loadFromStorage('properties', DEMO_PROPERTIES));
  const [warehouses, setWarehouses] = useState<Warehouse[]>(() => loadFromStorage('warehouses', DEMO_WAREHOUSES));
  const [invoices, setInvoices] = useState<Invoice[]>(() => loadFromStorage('invoices', DEMO_INVOICES));
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => loadFromStorage('vehicles', DEMO_VEHICLES));
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadFromStorage('transactions', DEMO_TRANSACTIONS));
  const [notifications, setNotifications] = useState<Notification[]>(() => loadFromStorage('notifications', DEMO_NOTIFICATIONS));
  const [tickets, setTickets] = useState<Ticket[]>(() => loadFromStorage('tickets', DEMO_TICKETS));
  const [firestoreConnected, setFirestoreConnected] = useState(false);
  const isFirebaseAuth = !!firebaseUser;

  // --- Firestore Sync: écouter les collections en temps réel ---
  // Ne se connecte que si l'utilisateur est authentifié via Firebase Auth
  // (les comptes démo utilisent uniquement localStorage)
  useEffect(() => {
    if (!isFirebaseAuth) {
      setFirestoreConnected(false);
      return;
    }

    const unsubscribers: (() => void)[] = [];
    let firstSnapshot = true;

    function subscribeCollection<T>(
      name: string,
      setter: React.Dispatch<React.SetStateAction<T[]>>
    ) {
      const unsub = onSnapshot(
        collection(db, name),
        (snapshot) => {
          const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as T));
          setter(data);
          if (firstSnapshot) {
            setFirestoreConnected(true);
            firstSnapshot = false;
          }
        },
        (err) => {
          console.warn(`Firestore ${name} erreur:`, err.message);
          setFirestoreConnected(false);
        }
      );
      unsubscribers.push(unsub);
    }

    try {
      subscribeCollection<Client>('clients', setClients);
      subscribeCollection<Deal>('deals', setDeals);
      subscribeCollection<Product>('products', setProducts);
      subscribeCollection<Warehouse>('warehouses', setWarehouses);
      subscribeCollection<Property>('properties', setProperties);
      subscribeCollection<Invoice>('invoices', setInvoices);
      subscribeCollection<Vehicle>('vehicles', setVehicles);
      subscribeCollection<Transaction>('transactions', setTransactions);
      subscribeCollection<Notification>('notifications', setNotifications);
      subscribeCollection<Ticket>('tickets', setTickets);
    } catch (err) {
      console.warn('Firestore non disponible, utilisation localStorage');
      setFirestoreConnected(false);
    }

    return () => unsubscribers.forEach(unsub => unsub());
  }, [isFirebaseAuth]);

  // --- Persist to localStorage (fallback) ---
  useEffect(() => { saveToStorage('clients', clients); }, [clients]);
  useEffect(() => { saveToStorage('deals', deals); }, [deals]);
  useEffect(() => { saveToStorage('products', products); }, [products]);
  useEffect(() => { saveToStorage('properties', properties); }, [properties]);
  useEffect(() => { saveToStorage('warehouses', warehouses); }, [warehouses]);
  useEffect(() => { saveToStorage('invoices', invoices); }, [invoices]);
  useEffect(() => { saveToStorage('vehicles', vehicles); }, [vehicles]);
  useEffect(() => { saveToStorage('transactions', transactions); }, [transactions]);
  useEffect(() => { saveToStorage('notifications', notifications); }, [notifications]);
  useEffect(() => { saveToStorage('tickets', tickets); }, [tickets]);

  // --- Helpers: sync Firestore seulement si authentifié Firebase ---
  const syncToFirestore = useCallback((collectionName: string, id: string, data: any) => {
    if (!isFirebaseAuth) return;
    setDoc(doc(db, collectionName, id), data).catch((err) => {
      console.warn(`Firestore write ${collectionName}/${id}:`, err.message);
    });
  }, [isFirebaseAuth]);

  const syncUpdateFirestore = useCallback((collectionName: string, id: string, data: any) => {
    if (!isFirebaseAuth) return;
    updateDoc(doc(db, collectionName, id), data).catch((err) => {
      console.warn(`Firestore update ${collectionName}/${id}:`, err.message);
    });
  }, [isFirebaseAuth]);

  const syncDeleteFirestore = useCallback((collectionName: string, id: string) => {
    if (!isFirebaseAuth) return;
    deleteDoc(doc(db, collectionName, id)).catch((err) => {
      console.warn(`Firestore delete ${collectionName}/${id}:`, err.message);
    });
  }, [isFirebaseAuth]);

  // --- CRUD avec sync Firestore ---
  // Client
  const addClient = useCallback((client: Client) => {
    setClients(prev => [...prev, client]);
    syncToFirestore('clients', client.id, client);
  }, [syncToFirestore]);
  const updateClient = useCallback((client: Client) => {
    setClients(prev => prev.map(c => c.id === client.id ? client : c));
    syncUpdateFirestore('clients', client.id, { ...client });
  }, [syncUpdateFirestore]);
  const deleteClient = useCallback((id: string) => {
    setClients(prev => prev.filter(c => c.id !== id));
    syncDeleteFirestore('clients', id);
  }, [syncDeleteFirestore]);

  // Deal
  const addDeal = useCallback((deal: Deal) => {
    setDeals(prev => [...prev, deal]);
    syncToFirestore('deals', deal.id, deal);
  }, [syncToFirestore]);
  const updateDeal = useCallback((deal: Deal) => {
    setDeals(prev => prev.map(d => d.id === deal.id ? deal : d));
    syncUpdateFirestore('deals', deal.id, { ...deal });
  }, [syncUpdateFirestore]);
  const deleteDeal = useCallback((id: string) => {
    setDeals(prev => prev.filter(d => d.id !== id));
    syncDeleteFirestore('deals', id);
  }, [syncDeleteFirestore]);

  // Product
  const addProduct = useCallback((product: Product) => {
    setProducts(prev => [...prev, product]);
    syncToFirestore('products', product.id, product);
  }, [syncToFirestore]);
  const updateProduct = useCallback((product: Product) => {
    setProducts(prev => prev.map(p => p.id === product.id ? product : p));
    syncUpdateFirestore('products', product.id, { ...product });
  }, [syncUpdateFirestore]);
  const deleteProduct = useCallback((id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    syncDeleteFirestore('products', id);
  }, [syncDeleteFirestore]);

  // Property
  const addProperty = useCallback((property: Property) => {
    setProperties(prev => [...prev, property]);
    syncToFirestore('properties', property.id, property);
  }, [syncToFirestore]);
  const updateProperty = useCallback((property: Property) => {
    setProperties(prev => prev.map(p => p.id === property.id ? property : p));
    syncUpdateFirestore('properties', property.id, { ...property });
  }, [syncUpdateFirestore]);
  const deleteProperty = useCallback((id: string) => {
    setProperties(prev => prev.filter(p => p.id !== id));
    syncDeleteFirestore('properties', id);
  }, [syncDeleteFirestore]);

  // Invoice
  const addInvoice = useCallback((invoice: Invoice) => {
    setInvoices(prev => [...prev, invoice]);
    syncToFirestore('invoices', invoice.id, invoice);
  }, [syncToFirestore]);
  const updateInvoice = useCallback((invoice: Invoice) => {
    setInvoices(prev => prev.map(i => i.id === invoice.id ? invoice : i));
    syncUpdateFirestore('invoices', invoice.id, { ...invoice });
  }, [syncUpdateFirestore]);
  const deleteInvoice = useCallback((id: string) => {
    setInvoices(prev => prev.filter(i => i.id !== id));
    syncDeleteFirestore('invoices', id);
  }, [syncDeleteFirestore]);

  // Vehicle
  const addVehicle = useCallback((vehicle: Vehicle) => {
    setVehicles(prev => [...prev, vehicle]);
    syncToFirestore('vehicles', vehicle.id, vehicle);
  }, [syncToFirestore]);
  const updateVehicle = useCallback((vehicle: Vehicle) => {
    setVehicles(prev => prev.map(v => v.id === vehicle.id ? vehicle : v));
    syncUpdateFirestore('vehicles', vehicle.id, { ...vehicle });
  }, [syncUpdateFirestore]);

  // Transaction
  const addTransaction = useCallback((transaction: Transaction) => {
    setTransactions(prev => [...prev, transaction]);
    syncToFirestore('transactions', transaction.id, transaction);
  }, [syncToFirestore]);
  const updateTransaction = useCallback((transaction: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === transaction.id ? transaction : t));
    syncUpdateFirestore('transactions', transaction.id, { ...transaction });
  }, [syncUpdateFirestore]);
  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    syncDeleteFirestore('transactions', id);
  }, [syncDeleteFirestore]);

  // Ticket
  const addTicket = useCallback((ticket: Ticket) => {
    setTickets(prev => [...prev, ticket]);
    syncToFirestore('tickets', ticket.id, ticket);
  }, [syncToFirestore]);
  const updateTicket = useCallback((ticket: Ticket) => {
    setTickets(prev => prev.map(t => t.id === ticket.id ? ticket : t));
    syncUpdateFirestore('tickets', ticket.id, { ...ticket });
  }, [syncUpdateFirestore]);
  const deleteTicket = useCallback((id: string) => {
    setTickets(prev => prev.filter(t => t.id !== id));
    syncDeleteFirestore('tickets', id);
  }, [syncDeleteFirestore]);

  // Notifications
  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    syncUpdateFirestore('notifications', id, { read: true });
  }, [syncUpdateFirestore]);
  const addNotification = useCallback((notification: Notification) => {
    setNotifications(prev => [...prev, notification]);
    syncToFirestore('notifications', notification.id, notification);
  }, [syncToFirestore]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const value: DataContextType = {
    clients, addClient, updateClient, deleteClient,
    deals, addDeal, updateDeal, deleteDeal,
    products, addProduct, updateProduct, deleteProduct,
    properties, addProperty, updateProperty, deleteProperty,
    warehouses,
    invoices, addInvoice, updateInvoice, deleteInvoice,
    vehicles, addVehicle, updateVehicle,
    transactions, addTransaction, updateTransaction, deleteTransaction,
    tickets, addTicket, updateTicket, deleteTicket,
    notifications, markNotificationRead, addNotification, unreadCount,
    firestoreConnected,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}

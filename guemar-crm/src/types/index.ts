// ==========================================
// GUEMAR SARL - Types & Interfaces
// ==========================================

// --- SITE VITRINE ---
export interface Service {
  id: string;
  title: string;
  description: string;
  iconName: string;
  longDescription?: string;
  features?: string[];
  image?: string;
}

export interface Project {
  id: string;
  title: string;
  category: string;
  image: string;
  description?: string;
  date?: string;
  client?: string;
}

// --- CRM / CLIENTS ---
export type ClientStatus = 'lead' | 'prospect' | 'client' | 'vip' | 'inactif';
export type ClientType = 'Particulier' | 'Entreprise';

export interface ClientNote {
  id: string;
  date: string;
  content: string;
  author: string;
}

export interface ClientInteraction {
  id: string;
  date: string;
  type: 'appel' | 'email' | 'reunion' | 'visite' | 'whatsapp' | 'autre';
  summary: string;
  author: string;
  nextAction?: string;
  nextActionDate?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: ClientType;
  status: ClientStatus;
  address?: string;
  city?: string;
  company?: string;
  contactPerson?: string; // Pour les entreprises
  totalSpent: number;
  notes: ClientNote[];
  interactions: ClientInteraction[];
  tags: string[];
  source?: 'site_web' | 'whatsapp' | 'telephone' | 'recommandation' | 'salon' | 'autre';
  createdAt: string;
  updatedAt: string;
}

// --- PIPELINE COMMERCIAL ---
export type DealStage = 'lead' | 'qualification' | 'proposition' | 'negociation' | 'gagne' | 'perdu';

export interface Deal {
  id: string;
  title: string;
  clientId: string;
  clientName: string;
  stage: DealStage;
  value: number;
  currency: string;
  probability: number; // 0-100
  service: string;
  description?: string;
  expectedCloseDate?: string;
  assignedTo?: string;
  notes: string[];
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
  lostReason?: string;
}

// --- PRODUITS & STOCK ---
export type ProductCategory = 'Agro' | 'Matériaux' | 'Pièces' | 'Services' | 'Carburant' | 'Autre';
export type StockMovementType = 'entree' | 'sortie' | 'transfert' | 'ajustement';

export interface Product {
  id: string;
  code: string;
  name: string;
  category: ProductCategory;
  unit: string;
  quantity: number;
  minStock: number;
  purchasePrice: number;
  sellingPrice: number;
  supplier?: string;
  warehouseId?: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: StockMovementType;
  quantity: number;
  fromWarehouse?: string;
  toWarehouse?: string;
  reason: string;
  date: string;
  userId: string;
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  type: 'Stockage' | 'Distribution';
  coordinates: { lat: number; lng: number };
  capacity: string;
}

// --- DOCUMENTS COMMERCIAUX ---
export type DocumentType = 'bon_commande' | 'bon_livraison' | 'devis' | 'facture';
export type InvoiceStatus = 'brouillon' | 'envoye' | 'accepte' | 'refuse' | 'paye' | 'partiellement_paye' | 'annule' | 'en_retard' | 'livre' | 'valide';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  unit?: string; // kg, unité, m², etc.
}

export interface Invoice {
  id: string;
  number: string; // FACT-2026-001, BC-2026-001, BL-2026-001, DEV-2026-001
  type: DocumentType;
  clientId: string;
  clientName: string;
  clientPhone?: string;
  clientAddress?: string;
  clientNIF?: string;
  date: string;
  dueDate: string;
  deliveryDate?: string; // Pour BL
  deliveryAddress?: string; // Pour BL
  orderReference?: string; // Ref BC lié au BL
  items: InvoiceItem[];
  subTotal: number;
  taxRate: number;
  tax: number;
  total: number;
  amountPaid: number;
  status: InvoiceStatus;
  notes?: string;
  paymentMethod?: 'especes' | 'orange_money' | 'virement';
  paymentHistory: PaymentRecord[];
  linkedDocuments?: { type: DocumentType; id: string; number: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  method: 'especes' | 'virement' | 'orange_money' | 'cheque' | 'autre';
  reference?: string;
  note?: string;
}

// --- LOGISTIQUE ---
export type VehicleStatus = 'Disponible' | 'En Mission' | 'Maintenance';

export interface VehicleLog {
  id: string;
  date: string;
  type: 'Carburant' | 'Maintenance' | 'Réparation' | 'Incident' | 'Mission';
  description: string;
  cost: number;
  mileageAtLog: number;
}

export interface Vehicle {
  id: string;
  plate: string;
  model: string;
  type: 'Camion' | 'Utilitaire' | 'Engin';
  image?: string;
  supplier?: string;
  purchasePrice?: number;
  status: VehicleStatus;
  driverId?: string;
  mileage: number;
  lastMaintenance?: string;
  coordinates?: { lat: number; lng: number };
  logs: VehicleLog[];
  purchaseDate?: string;
}

export interface Driver {
  id: string;
  name: string;
  license: string;
  phone: string;
  status: 'Disponible' | 'En Mission' | 'Repos';
}

export interface Shipment {
  id: string;
  trackingId: string;
  vehicleId: string;
  driverId: string;
  origin: string;
  destination: string;
  status: 'En préparation' | 'En transit' | 'Livré' | 'Annulé';
  departureDate: string;
  estimatedArrival: string;
  actualArrival?: string;
  cargo: string;
  weight: number;
  cost: number;
  clientId?: string;
  trackingHistory: { date: string; status: string; location: string }[];
}

// --- FINANCE ---
export type TransactionType = 'Recette' | 'Dépense';
export type TransactionCategory = 'Ventes' | 'Immobilier' | 'Maintenance' | 'Salaires' | 'Carburant' | 'Loyer' | 'Autre' | 'Logistique/Achat';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  reference?: string;
}

// --- IMMOBILIER ---
export interface PropertyAmenities {
  garage: boolean;
  pool: boolean;
  garden: boolean;
  externalBath: boolean;
  externalRoom: boolean;
  security: boolean;
  ac: boolean;
  balcony: boolean;
  cellar: boolean;
}

export interface RealEstateFinancials {
  commissionRate: number;
  managementFeeRate: number;
  visitFee: number;
  applicationFee: number;
  currency: string;
}

export interface PropertyHistory {
  date: string;
  action: 'Création' | 'Modification' | 'Visite' | 'Offre' | 'Location' | 'Vente' | 'Maintenance';
  note: string;
  user: string;
}

export interface Landlord {
  id: string;
  name: string;
  phone: string;
  email?: string;
}

export interface Property {
  id: string;
  title: string;
  price: number;
  type: 'Terrain' | 'Maison' | 'Appartement' | 'Bureau' | 'Entrepôt' | 'Local Commercial';
  status: 'Disponible' | 'Loué' | 'Vendu' | 'En négociation';
  transactionType: 'Vente' | 'Location';
  location: string;
  area: number;
  bedrooms?: number;
  bathrooms?: number;
  description: string;
  images: string[];
  coordinates?: { lat: number; lng: number };
  amenities: PropertyAmenities;
  financials: RealEstateFinancials;
  history: PropertyHistory[];
  landlord?: Landlord;
}

// --- TICKETS / SUPPORT ---
export type TicketStatus = 'Nouveau' | 'En cours' | 'Traité';
export type TicketPriority = 'Basse' | 'Moyenne' | 'Haute';

export interface Ticket {
  id: string;
  source: 'Web' | 'Email' | 'Téléphone' | 'Guichet';
  clientName: string;
  contact: string;
  service: string;
  message: string;
  status: TicketStatus;
  date: string;
  priority: TicketPriority;
  assignedTo?: string;
  resolution?: string;
}

// --- NOTIFICATIONS ---
export type NotificationType = 'stock_bas' | 'facture_retard' | 'rdv_rappel' | 'deal_expire' | 'maintenance' | 'nouveau_ticket' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  date: string;
  read: boolean;
  link?: string;
}

// --- AUTH ---
export type UserRole = 'admin' | 'manager' | 'viewer';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  avatar?: string;
}

// --- COMPANY INFO ---
export interface CompanyInfo {
  name: string;
  phone: string;
  email: string;
  address: string;
  rccm: string;
  nina: string;
  orangeMoney: string;
  whatsappLink: string;
}

// Infos officielles GUEMAR SARL
export const GUEMAR_INFO: CompanyInfo = {
  name: 'GUEMAR SARL',
  phone: '+223 73 72 77 77',
  email: 'guemarsarl@gmail.com',
  address: 'Bamako, Mali',
  rccm: 'Ma.BKO.2025.B - 10 525',
  nina: '42509191889133Y',
  orangeMoney: '73727777',
  whatsappLink: 'https://wa.me/22373727777',
};

export const GUEMAR_SERVICES = [
  'Management Et Conseil',
  'Immobilier',
  'Commerce général / Import Export',
  'Logistique Et Transport',
  'Prestation de services Et Insertion Professionnelle',
  'Aviculture / Agriculture / Élevage',
  'Manufacturing',
  'BTP Et Services aux Particuliers',
  'Distribution Et E-Commerce',
  'Communication Et Événementiel',
] as const;

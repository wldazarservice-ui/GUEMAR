import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe, Save, Eye, Plus, Trash2, GripVertical, ChevronUp, ChevronDown,
  Type, Image, ToggleLeft, ToggleRight, Phone, Mail, MapPin, MessageSquare,
  FileText, Calendar, Tag, X, Edit3, Check, ExternalLink,
  Briefcase, Building2, Truck, Landmark, ShoppingCart, Megaphone,
  Wheat, Factory, Wrench, Monitor, Settings, Info, Users, Award,
  Star, Hash, Link, CreditCard, Newspaper
} from 'lucide-react';
import { GUEMAR_INFO, GUEMAR_SERVICES } from '../../../types';

// ==========================================
// Types
// ==========================================

interface HeroData {
  title: string;
  subtitle: string;
  tagline: string;
  highlightedServices: string[];
  animationEnabled: boolean;
}

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

interface AboutData {
  description: string;
  stats: {
    employees: number;
    yearsExperience: number;
    projectsCompleted: number;
    satisfiedClients: number;
  };
  values: string[];
}

interface ContactData {
  phone: string;
  email: string;
  address: string;
  whatsapp: string;
  rccm: string;
  nina: string;
  orangeMoney: string;
  facebook: string;
  instagram: string;
  linkedin: string;
  twitter: string;
}

interface BlogPost {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  date: string;
  published: boolean;
  category: 'Actualité' | 'Projet' | 'Offre' | 'Événement';
}

type TabKey = 'hero' | 'services' | 'about' | 'contact' | 'posts';

// ==========================================
// Constants
// ==========================================

const ICON_OPTIONS = [
  { name: 'Briefcase', label: 'Briefcase' },
  { name: 'Building2', label: 'Immobilier' },
  { name: 'Truck', label: 'Transport' },
  { name: 'Landmark', label: 'Finance' },
  { name: 'ShoppingCart', label: 'Commerce' },
  { name: 'Megaphone', label: 'Communication' },
  { name: 'Wheat', label: 'Agriculture' },
  { name: 'Factory', label: 'Industrie' },
  { name: 'Wrench', label: 'Services' },
  { name: 'Monitor', label: 'Digital' },
  { name: 'Users', label: 'RH' },
  { name: 'Award', label: 'Qualité' },
  { name: 'Star', label: 'Premium' },
  { name: 'Globe', label: 'International' },
  { name: 'Settings', label: 'Technique' },
];

const ICON_MAP: Record<string, React.ReactNode> = {
  Briefcase: <Briefcase className="w-5 h-5" />,
  Building2: <Building2 className="w-5 h-5" />,
  Truck: <Truck className="w-5 h-5" />,
  Landmark: <Landmark className="w-5 h-5" />,
  ShoppingCart: <ShoppingCart className="w-5 h-5" />,
  Megaphone: <Megaphone className="w-5 h-5" />,
  Wheat: <Wheat className="w-5 h-5" />,
  Factory: <Factory className="w-5 h-5" />,
  Wrench: <Wrench className="w-5 h-5" />,
  Monitor: <Monitor className="w-5 h-5" />,
  Users: <Users className="w-5 h-5" />,
  Award: <Award className="w-5 h-5" />,
  Star: <Star className="w-5 h-5" />,
  Globe: <Globe className="w-5 h-5" />,
  Settings: <Settings className="w-5 h-5" />,
};

const DEFAULT_ICON_MAPPING: Record<string, string> = {
  'Management Et Conseil': 'Briefcase',
  'Immobilier': 'Building2',
  'Commerce général / Import Export': 'ShoppingCart',
  'Logistique Et Transport': 'Truck',
  'Prestation de services Et Insertion Professionnelle': 'Users',
  'Aviculture / Agriculture / Élevage': 'Wheat',
  'Manufacturing': 'Factory',
  'BTP Et Services aux Particuliers': 'Wrench',
  'Distribution Et E-Commerce': 'Monitor',
  'Communication Et Événementiel': 'Megaphone',
};

const POST_CATEGORIES = ['Actualité', 'Projet', 'Offre', 'Événement'] as const;

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'hero', label: 'Hero', icon: <Type className="w-4 h-4" /> },
  { key: 'services', label: 'Services', icon: <Briefcase className="w-4 h-4" /> },
  { key: 'about', label: 'À Propos', icon: <Info className="w-4 h-4" /> },
  { key: 'contact', label: 'Contact & Infos', icon: <Phone className="w-4 h-4" /> },
  { key: 'posts', label: 'Actualités', icon: <Newspaper className="w-4 h-4" /> },
];

const LS_PREFIX = 'guemar_site_';

// ==========================================
// Helpers
// ==========================================

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function loadFromLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToLS<T>(key: string, data: T): void {
  localStorage.setItem(LS_PREFIX + key, JSON.stringify(data));
}

// ==========================================
// Default Data
// ==========================================

const defaultHero: HeroData = {
  title: 'GUEMAR SARL',
  subtitle: 'Société Multiservice',
  tagline: 'Commerce Général • BTP • Immobilier • Logistique • Finance',
  highlightedServices: [...GUEMAR_SERVICES].slice(0, 5),
  animationEnabled: true,
};

const defaultServices: ServiceItem[] = GUEMAR_SERVICES.map((title, i) => ({
  id: generateId() + i,
  title,
  description: '',
  iconName: DEFAULT_ICON_MAPPING[title] || 'Briefcase',
}));

const defaultAbout: AboutData = {
  description:
    'GUEMAR SARL est une société multiservice basée à Bamako, Mali. Nous offrons une gamme complète de services couvrant le commerce général, le BTP, l\'immobilier, la logistique, la finance et bien plus encore.',
  stats: {
    employees: 50,
    yearsExperience: 5,
    projectsCompleted: 120,
    satisfiedClients: 200,
  },
  values: ['Excellence', 'Intégrité', 'Innovation', 'Engagement', 'Proximité'],
};

const defaultContact: ContactData = {
  phone: GUEMAR_INFO.phone,
  email: GUEMAR_INFO.email,
  address: GUEMAR_INFO.address,
  whatsapp: GUEMAR_INFO.whatsappLink,
  rccm: GUEMAR_INFO.rccm,
  nina: GUEMAR_INFO.nina,
  orangeMoney: GUEMAR_INFO.orangeMoney,
  facebook: '',
  instagram: '',
  linkedin: '',
  twitter: '',
};

const defaultPosts: BlogPost[] = [];

// ==========================================
// Animation variants
// ==========================================

const fadeInVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.2 } },
};
const fadeIn = { variants: fadeInVariants, initial: 'hidden' as const, animate: 'visible' as const, exit: 'exit' as const };

// ==========================================
// Component
// ==========================================

const SiteManagerModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('hero');
  const [toast, setToast] = useState<string | null>(null);

  // Data states
  const [hero, setHero] = useState<HeroData>(() => loadFromLS('hero', defaultHero));
  const [services, setServices] = useState<ServiceItem[]>(() => loadFromLS('services', defaultServices));
  const [about, setAbout] = useState<AboutData>(() => loadFromLS('about', defaultAbout));
  const [contact, setContact] = useState<ContactData>(() => loadFromLS('contact', defaultContact));
  const [posts, setPosts] = useState<BlogPost[]>(() => loadFromLS('posts', defaultPosts));

  // Post editing
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);

  // Auto-save to localStorage on changes
  useEffect(() => { saveToLS('hero', hero); }, [hero]);
  useEffect(() => { saveToLS('services', services); }, [services]);
  useEffect(() => { saveToLS('about', about); }, [about]);
  useEffect(() => { saveToLS('contact', contact); }, [contact]);
  useEffect(() => { saveToLS('posts', posts); }, [posts]);

  // Toast
  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleSave = () => {
    saveToLS('hero', hero);
    saveToLS('services', services);
    saveToLS('about', about);
    saveToLS('contact', contact);
    saveToLS('posts', posts);
    showToast('Modifications sauvegardées avec succès !');
  };

  // Service helpers
  const addService = () => {
    setServices(prev => [...prev, {
      id: generateId(),
      title: 'Nouveau Service',
      description: '',
      iconName: 'Briefcase',
    }]);
  };

  const removeService = (id: string) => {
    setServices(prev => prev.filter(s => s.id !== id));
  };

  const updateService = (id: string, field: keyof ServiceItem, value: string) => {
    setServices(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const moveService = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= services.length) return;
    const updated = [...services];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setServices(updated);
  };

  // About helpers
  const addValue = () => {
    setAbout(prev => ({ ...prev, values: [...prev.values, ''] }));
  };

  const removeValue = (index: number) => {
    setAbout(prev => ({ ...prev, values: prev.values.filter((_, i) => i !== index) }));
  };

  const updateValue = (index: number, value: string) => {
    setAbout(prev => ({
      ...prev,
      values: prev.values.map((v, i) => i === index ? value : v),
    }));
  };

  // Post helpers
  const openPostModal = (post?: BlogPost) => {
    setEditingPost(post || {
      id: generateId(),
      title: '',
      content: '',
      imageUrl: '',
      date: new Date().toISOString().split('T')[0],
      published: false,
      category: 'Actualité',
    });
    setShowPostModal(true);
  };

  const savePost = () => {
    if (!editingPost) return;
    setPosts(prev => {
      const exists = prev.find(p => p.id === editingPost.id);
      if (exists) return prev.map(p => p.id === editingPost.id ? editingPost : p);
      return [...prev, editingPost];
    });
    setShowPostModal(false);
    setEditingPost(null);
    showToast('Article sauvegardé !');
  };

  const deletePost = (id: string) => {
    setPosts(prev => prev.filter(p => p.id !== id));
    showToast('Article supprimé.');
  };

  const togglePostPublished = (id: string) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, published: !p.published } : p));
  };

  // ==========================================
  // Render Tab Content
  // ==========================================

  const renderHeroTab = () => (
    <motion.div key="hero" {...fadeIn} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Titre principal</label>
          <input
            type="text"
            value={hero.title}
            onChange={e => setHero(prev => ({ ...prev, title: e.target.value }))}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sous-titre</label>
          <input
            type="text"
            value={hero.subtitle}
            onChange={e => setHero(prev => ({ ...prev, subtitle: e.target.value }))}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Tagline</label>
        <input
          type="text"
          value={hero.tagline}
          onChange={e => setHero(prev => ({ ...prev, tagline: e.target.value }))}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Services mis en avant</label>
        <div className="flex flex-wrap gap-2">
          {GUEMAR_SERVICES.map(s => {
            const isSelected = hero.highlightedServices.includes(s);
            return (
              <button
                key={s}
                onClick={() => setHero(prev => ({
                  ...prev,
                  highlightedServices: isSelected
                    ? prev.highlightedServices.filter(h => h !== s)
                    : [...prev.highlightedServices, s],
                }))}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  isSelected
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
        <button
          onClick={() => setHero(prev => ({ ...prev, animationEnabled: !prev.animationEnabled }))}
          className="text-amber-500"
        >
          {hero.animationEnabled ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-gray-400" />}
        </button>
        <div>
          <p className="font-medium text-gray-800">Animation Hero</p>
          <p className="text-sm text-gray-500">
            {hero.animationEnabled ? 'Activée' : 'Désactivée'} — animation d'entrée sur la page d'accueil
          </p>
        </div>
      </div>

      {/* Preview card */}
      <div className="p-6 bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl text-white">
        <p className="text-xs uppercase tracking-wider text-amber-400 mb-2">Aperçu</p>
        <h2 className="text-2xl font-bold">{hero.title}</h2>
        <p className="text-lg text-gray-300 mt-1">{hero.subtitle}</p>
        <p className="text-sm text-gray-400 mt-2">{hero.tagline}</p>
        <div className="flex flex-wrap gap-2 mt-4">
          {hero.highlightedServices.map(s => (
            <span key={s} className="px-2 py-1 bg-amber-500/20 text-amber-300 rounded text-xs">{s}</span>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const renderServicesTab = () => (
    <motion.div key="services" {...fadeIn} className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-gray-500">{services.length} service(s) configuré(s)</p>
        <button
          onClick={addService}
          className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-medium hover:bg-amber-600 transition"
        >
          <Plus className="w-4 h-4" /> Ajouter
        </button>
      </div>

      <div className="space-y-3">
        {services.map((service, index) => (
          <div key={service.id} className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center gap-1 pt-1">
                <button
                  onClick={() => moveService(index, 'up')}
                  disabled={index === 0}
                  className="p-1 hover:bg-gray-100 rounded disabled:opacity-30 transition"
                >
                  <ChevronUp className="w-4 h-4 text-gray-400" />
                </button>
                <GripVertical className="w-4 h-4 text-gray-300" />
                <button
                  onClick={() => moveService(index, 'down')}
                  disabled={index === services.length - 1}
                  className="p-1 hover:bg-gray-100 rounded disabled:opacity-30 transition"
                >
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>
              </div>

              <div className="flex-1 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Titre</label>
                    <input
                      type="text"
                      value={service.title}
                      onChange={e => updateService(service.id, 'title', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Icône</label>
                    <select
                      value={service.iconName}
                      onChange={e => updateService(service.id, 'iconName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none bg-white"
                    >
                      {ICON_OPTIONS.map(opt => (
                        <option key={opt.name} value={opt.name}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
                  <textarea
                    value={service.description}
                    onChange={e => updateService(service.id, 'description', e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none resize-none"
                    placeholder="Description courte du service..."
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-9 h-9 flex items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  {ICON_MAP[service.iconName] || <Briefcase className="w-5 h-5" />}
                </span>
                <button
                  onClick={() => removeService(service.id)}
                  className="p-2 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-lg transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );

  const renderAboutTab = () => (
    <motion.div key="about" {...fadeIn} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description de l'entreprise</label>
        <textarea
          value={about.description}
          onChange={e => setAbout(prev => ({ ...prev, description: e.target.value }))}
          rows={5}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none resize-none transition"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">Statistiques</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { key: 'employees' as const, label: 'Employés', icon: <Users className="w-5 h-5 text-amber-500" /> },
            { key: 'yearsExperience' as const, label: "Années d'expérience", icon: <Calendar className="w-5 h-5 text-blue-500" /> },
            { key: 'projectsCompleted' as const, label: 'Projets réalisés', icon: <Check className="w-5 h-5 text-green-500" /> },
            { key: 'satisfiedClients' as const, label: 'Clients satisfaits', icon: <Star className="w-5 h-5 text-purple-500" /> },
          ].map(stat => (
            <div key={stat.key} className="p-4 bg-gray-50 rounded-xl text-center space-y-2">
              <div className="flex justify-center">{stat.icon}</div>
              <input
                type="number"
                value={about.stats[stat.key]}
                onChange={e => setAbout(prev => ({
                  ...prev,
                  stats: { ...prev.stats, [stat.key]: parseInt(e.target.value) || 0 },
                }))}
                className="w-full text-center text-2xl font-bold text-gray-800 bg-transparent border-b-2 border-gray-200 focus:border-amber-500 outline-none pb-1 transition"
              />
              <p className="text-xs text-gray-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium text-gray-700">Valeurs de l'entreprise</label>
          <button
            onClick={addValue}
            className="flex items-center gap-1 text-sm text-amber-600 hover:text-amber-700 font-medium"
          >
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>
        <div className="space-y-2">
          {about.values.map((value, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="w-6 h-6 flex items-center justify-center rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                {index + 1}
              </span>
              <input
                type="text"
                value={value}
                onChange={e => updateValue(index, e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                placeholder="Valeur..."
              />
              <button
                onClick={() => removeValue(index)}
                className="p-1.5 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const renderContactTab = () => (
    <motion.div key="contact" {...fadeIn} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[
          { key: 'phone' as const, label: 'Téléphone', icon: <Phone className="w-4 h-4 text-gray-400" />, type: 'tel' },
          { key: 'email' as const, label: 'Email', icon: <Mail className="w-4 h-4 text-gray-400" />, type: 'email' },
          { key: 'address' as const, label: 'Adresse', icon: <MapPin className="w-4 h-4 text-gray-400" />, type: 'text' },
          { key: 'whatsapp' as const, label: 'Lien WhatsApp', icon: <MessageSquare className="w-4 h-4 text-gray-400" />, type: 'url' },
          { key: 'orangeMoney' as const, label: 'Numéro Orange Money', icon: <CreditCard className="w-4 h-4 text-gray-400" />, type: 'text' },
        ].map(field => (
          <div key={field.key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2">{field.icon}</span>
              <input
                type={field.type}
                value={contact[field.key]}
                onChange={e => setContact(prev => ({ ...prev, [field.key]: e.target.value }))}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-100 pt-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Informations légales</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">RCCM</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2"><Hash className="w-4 h-4 text-gray-400" /></span>
              <input
                type="text"
                value={contact.rccm}
                onChange={e => setContact(prev => ({ ...prev, rccm: e.target.value }))}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">NINA</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2"><Hash className="w-4 h-4 text-gray-400" /></span>
              <input
                type="text"
                value={contact.nina}
                onChange={e => setContact(prev => ({ ...prev, nina: e.target.value }))}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 pt-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Réseaux sociaux</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            { key: 'facebook' as const, label: 'Facebook' },
            { key: 'instagram' as const, label: 'Instagram' },
            { key: 'linkedin' as const, label: 'LinkedIn' },
            { key: 'twitter' as const, label: 'Twitter / X' },
          ].map(field => (
            <div key={field.key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2"><Link className="w-4 h-4 text-gray-400" /></span>
                <input
                  type="url"
                  value={contact[field.key]}
                  onChange={e => setContact(prev => ({ ...prev, [field.key]: e.target.value }))}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition"
                  placeholder={`https://${field.key}.com/...`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const renderPostsTab = () => (
    <motion.div key="posts" {...fadeIn} className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm text-gray-500">{posts.length} article(s)</p>
        <button
          onClick={() => openPostModal()}
          className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-medium hover:bg-amber-600 transition"
        >
          <Plus className="w-4 h-4" /> Nouvel article
        </button>
      </div>

      {posts.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Newspaper className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="font-medium">Aucun article</p>
          <p className="text-sm mt-1">Créez votre premier article ou actualité.</p>
        </div>
      )}

      <div className="space-y-3">
        {posts.map(post => (
          <div key={post.id} className="flex items-center gap-4 p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
            {post.imageUrl && (
              <img src={post.imageUrl} alt="" className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-medium text-gray-800 truncate">{post.title || 'Sans titre'}</h4>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  post.published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                }`}>
                  {post.published ? 'Publié' : 'Brouillon'}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                <span className="flex items-center gap-1"><Tag className="w-3 h-3" />{post.category}</span>
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{post.date}</span>
              </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                onClick={() => togglePostPublished(post.id)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
                title={post.published ? 'Dépublier' : 'Publier'}
              >
                {post.published
                  ? <ToggleRight className="w-5 h-5 text-green-500" />
                  : <ToggleLeft className="w-5 h-5 text-gray-400" />
                }
              </button>
              <button
                onClick={() => openPostModal(post)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <Edit3 className="w-4 h-4 text-gray-500" />
              </button>
              <button
                onClick={() => deletePost(post.id)}
                className="p-2 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-lg transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'hero': return renderHeroTab();
      case 'services': return renderServicesTab();
      case 'about': return renderAboutTab();
      case 'contact': return renderContactTab();
      case 'posts': return renderPostsTab();
    }
  };

  // ==========================================
  // Main Render
  // ==========================================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Globe className="w-7 h-7 text-amber-500" />
            Gestion du Site Vitrine
          </h1>
          <p className="text-gray-500 text-sm mt-1">Gérez le contenu de votre site web public</p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
          >
            <ExternalLink className="w-4 h-4" />
            Voir le site
          </a>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600 shadow-sm transition"
          >
            <Save className="w-4 h-4" />
            Sauvegarder
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? 'bg-white text-gray-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <AnimatePresence mode="wait">
          {renderContent()}
        </AnimatePresence>
      </div>

      {/* Post Modal */}
      <AnimatePresence>
        {showPostModal && editingPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setShowPostModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-800">
                  {posts.find(p => p.id === editingPost.id) ? 'Modifier l\'article' : 'Nouvel article'}
                </h2>
                <button onClick={() => setShowPostModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Titre</label>
                  <input
                    type="text"
                    value={editingPost.title}
                    onChange={e => setEditingPost(prev => prev ? { ...prev, title: e.target.value } : null)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                    placeholder="Titre de l'article"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
                    <select
                      value={editingPost.category}
                      onChange={e => setEditingPost(prev => prev ? { ...prev, category: e.target.value as BlogPost['category'] } : null)}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none bg-white"
                    >
                      {POST_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={editingPost.date}
                      onChange={e => setEditingPost(prev => prev ? { ...prev, date: e.target.value } : null)}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                  <input
                    type="url"
                    value={editingPost.imageUrl}
                    onChange={e => setEditingPost(prev => prev ? { ...prev, imageUrl: e.target.value } : null)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contenu</label>
                  <textarea
                    value={editingPost.content}
                    onChange={e => setEditingPost(prev => prev ? { ...prev, content: e.target.value } : null)}
                    rows={8}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none resize-none"
                    placeholder="Contenu de l'article..."
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setEditingPost(prev => prev ? { ...prev, published: !prev.published } : null)}
                    className="text-amber-500"
                  >
                    {editingPost.published
                      ? <ToggleRight className="w-7 h-7 text-green-500" />
                      : <ToggleLeft className="w-7 h-7 text-gray-400" />
                    }
                  </button>
                  <span className="text-sm text-gray-600">
                    {editingPost.published ? 'Publié' : 'Brouillon'}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-3 p-6 border-t border-gray-100">
                <button
                  onClick={() => setShowPostModal(false)}
                  className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
                >
                  Annuler
                </button>
                <button
                  onClick={savePost}
                  className="px-5 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600 transition"
                >
                  <span className="flex items-center gap-2">
                    <Save className="w-4 h-4" />
                    Enregistrer
                  </span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 bg-gray-900 text-white rounded-xl shadow-lg"
          >
            <Check className="w-5 h-5 text-green-400" />
            <span className="text-sm font-medium">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SiteManagerModule;

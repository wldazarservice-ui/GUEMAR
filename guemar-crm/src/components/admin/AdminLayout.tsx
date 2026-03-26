import React, { useState, useEffect, type ElementType } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  LayoutDashboard, Users, ShoppingCart, FileText, Truck, Wallet,
  Building, Bell, LogOut, Menu, X, Search, Wifi, WifiOff,
  Target, Map, Settings, Monitor, Headset
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Modules
import Dashboard from './modules/Dashboard';
import ClientsModule from './modules/ClientsModule';
import PipelineModule from './modules/PipelineModule';
import StockModule from './modules/StockModule';
import InvoicesModule from './modules/InvoicesModule';
import LogisticsModule from './modules/LogisticsModule';
import FinanceModule from './modules/FinanceModule';
import RealEstateModule from './modules/RealEstateModule';
import MapModule from './modules/MapModule';
import SiteManagerModule from './modules/SiteManagerModule';
import TicketsModule from './modules/TicketsModule';
import POSModule from './modules/POSModule';
import NotificationsPanel from './NotificationsPanel';
import GlobalSearch from './GlobalSearch';

type ModuleKey = 'dashboard' | 'clients' | 'pipeline' | 'stock' | 'invoices' | 'pos' | 'logistics' | 'finance' | 'realestate' | 'map' | 'site' | 'tickets';

const MODULES: { key: ModuleKey; label: string; icon: ElementType; color: string; roles: string[]; section: string }[] = [
  // GÉNÉRAL
  { key: 'dashboard', label: 'Tableau de Bord', icon: LayoutDashboard, color: 'text-blue-500', roles: ['admin', 'manager', 'viewer'], section: 'Général' },
  { key: 'map', label: 'Carte', icon: Map, color: 'text-teal-500', roles: ['admin', 'manager', 'viewer'], section: 'Général' },
  // COMMERCIAL
  { key: 'clients', label: 'Clients CRM', icon: Users, color: 'text-emerald-500', roles: ['admin', 'manager'], section: 'Commercial' },
  { key: 'pipeline', label: 'Pipeline', icon: Target, color: 'text-purple-500', roles: ['admin', 'manager'], section: 'Commercial' },
  { key: 'pos', label: 'Point de Vente', icon: Monitor, color: 'text-violet-500', roles: ['admin', 'manager'], section: 'Commercial' },
  // GESTION
  { key: 'stock', label: 'Stocks & Produits', icon: ShoppingCart, color: 'text-orange-500', roles: ['admin', 'manager'], section: 'Gestion' },
  { key: 'invoices', label: 'Devis & Factures', icon: FileText, color: 'text-cyan-500', roles: ['admin', 'manager'], section: 'Gestion' },
  { key: 'finance', label: 'Finance', icon: Wallet, color: 'text-green-500', roles: ['admin'], section: 'Gestion' },
  // OPÉRATIONS
  { key: 'logistics', label: 'Logistique', icon: Truck, color: 'text-amber-500', roles: ['admin', 'manager'], section: 'Opérations' },
  { key: 'realestate', label: 'Immobilier', icon: Building, color: 'text-rose-500', roles: ['admin', 'manager'], section: 'Opérations' },
  // ADMINISTRATION
  { key: 'tickets', label: 'Support', icon: Headset, color: 'text-pink-500', roles: ['admin', 'manager'], section: 'Administration' },
  { key: 'site', label: 'Gestion Site', icon: Settings, color: 'text-slate-500', roles: ['admin'], section: 'Administration' },
];

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const { unreadCount, firestoreConnected } = useData();
  const [activeModule, setActiveModule] = useState<ModuleKey>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Keyboard shortcut: Cmd+K / Ctrl+K pour recherche
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavigate = (module: string) => setActiveModule(module as ModuleKey);

  // Filtrer les modules selon le rôle
  const userRole = user?.role || 'viewer';
  const accessibleModules = MODULES.filter(m => m.roles.includes(userRole));

  const renderModule = () => {
    const moduleConfig = MODULES.find(m => m.key === activeModule);
    if (moduleConfig && !moduleConfig.roles.includes(userRole)) {
      return (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <X size={40} className="text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Accès restreint</h2>
          <p className="text-slate-500">Vous n'avez pas les permissions pour accéder à ce module.</p>
          <button
            onClick={() => setActiveModule('dashboard')}
            className="mt-4 px-6 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors"
          >
            Retour au tableau de bord
          </button>
        </div>
      );
    }

    switch (activeModule) {
      case 'dashboard': return <Dashboard onNavigate={handleNavigate} />;
      case 'clients': return <ClientsModule />;
      case 'pipeline': return <PipelineModule />;
      case 'stock': return <StockModule />;
      case 'invoices': return <InvoicesModule />;
      case 'pos': return <POSModule />;
      case 'logistics': return <LogisticsModule />;
      case 'finance': return <FinanceModule />;
      case 'realestate': return <RealEstateModule />;
      case 'map': return <MapModule />;
      case 'site': return <SiteManagerModule />;
      case 'tickets': return <TicketsModule />;
      default: return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile backdrop */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        ${isMobile
          ? `w-64 fixed h-full z-40 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`
          : `${sidebarOpen ? 'w-64' : 'w-20'} fixed h-full z-30 transition-all duration-300`
        } bg-white border-r border-slate-200 flex flex-col
      `}>
        {/* Logo */}
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <img src="/logo-guemar.jpeg" alt="GUEMAR" className="h-10 flex-shrink-0" />
          {(isMobile || sidebarOpen) && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h1 className="font-bold text-slate-800 text-sm">GUEMAR SARL</h1>
              <p className="text-[10px] text-slate-400">Administration</p>
            </motion.div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {accessibleModules.map((mod, idx) => {
            const { key, label, icon: Icon, color } = mod;
            const showSection = idx === 0 || mod.section !== accessibleModules[idx - 1].section;
            return (
              <React.Fragment key={key}>
                {showSection && (isMobile || sidebarOpen) && (
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-3 pt-3 pb-1">{mod.section}</p>
                )}
                <button
                  onClick={() => {
                    setActiveModule(key);
                    if (isMobile) setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    activeModule === key
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                  }`}
                >
                  <Icon size={20} className={activeModule === key ? 'text-amber-600' : color} />
                  {(isMobile || sidebarOpen) && <span>{label}</span>}
                </button>
              </React.Fragment>
            );
          })}
        </nav>

        {/* Firestore status + User section */}
        <div className="p-3 border-t border-slate-100">
          {(isMobile || sidebarOpen) && (
            <div className={`flex items-center gap-2 px-3 py-1.5 mb-2 rounded-lg text-xs ${
              firestoreConnected ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-400'
            }`}>
              {firestoreConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
              <span>{firestoreConnected ? 'Firestore connecté' : 'Mode local'}</span>
            </div>
          )}

          <div className={`flex items-center ${(isMobile || sidebarOpen) ? 'gap-3' : 'justify-center'} px-3 py-2`}>
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-bold">
                {user?.displayName?.charAt(0) || 'A'}
              </span>
            </div>
            {(isMobile || sidebarOpen) && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-700 truncate">{user?.displayName}</p>
                <p className="text-[10px] text-slate-400 capitalize">{user?.role}</p>
              </div>
            )}
          </div>
          <button
            onClick={signOut}
            className={`w-full flex items-center ${(isMobile || sidebarOpen) ? 'gap-2' : 'justify-center'} px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-xl transition-colors mt-1`}
          >
            <LogOut size={18} />
            {(isMobile || sidebarOpen) && <span>Déconnexion</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className={`flex-1 ${isMobile ? 'ml-0' : (sidebarOpen ? 'ml-64' : 'ml-20')} transition-all duration-300`}>
        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-3 md:px-6 py-3 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h2 className="font-bold text-slate-800">
                {MODULES.find(m => m.key === activeModule)?.label}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search button */}
            <button
              onClick={() => setShowSearch(true)}
              className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors text-slate-500 text-sm"
            >
              <Search size={16} />
              <span className="hidden sm:inline">Rechercher...</span>
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 bg-white border border-slate-300 rounded text-[10px] text-slate-400 font-mono">
                ⌘K
              </kbd>
            </button>

            {/* Notifications */}
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors relative"
            >
              <Bell size={20} className="text-slate-600" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Notifications Panel */}
        <AnimatePresence>
          {showNotifications && (
            <NotificationsPanel onClose={() => setShowNotifications(false)} />
          )}
        </AnimatePresence>

        {/* Global Search */}
        <GlobalSearch
          isOpen={showSearch}
          onClose={() => setShowSearch(false)}
          onNavigate={(module) => {
            handleNavigate(module);
            setShowSearch(false);
          }}
        />

        {/* Module content */}
        <main className="p-3 md:p-6">
          <div key={activeModule}>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {renderModule()}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}

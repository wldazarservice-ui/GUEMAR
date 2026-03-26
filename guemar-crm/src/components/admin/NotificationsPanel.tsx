import React from 'react';
import { useData } from '../../context/DataContext';
import { X, Package, FileWarning, Wrench, TrendingUp, Bell, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import type { NotificationType } from '../../types';

const NOTIF_ICONS: Record<NotificationType, React.ElementType> = {
  stock_bas: Package,
  facture_retard: FileWarning,
  maintenance: Wrench,
  deal_expire: TrendingUp,
  rdv_rappel: Bell,
  nouveau_ticket: Bell,
  info: Bell,
};

const NOTIF_COLORS: Record<NotificationType, string> = {
  stock_bas: 'bg-orange-100 text-orange-600',
  facture_retard: 'bg-red-100 text-red-600',
  maintenance: 'bg-blue-100 text-blue-600',
  deal_expire: 'bg-purple-100 text-purple-600',
  rdv_rappel: 'bg-cyan-100 text-cyan-600',
  nouveau_ticket: 'bg-green-100 text-green-600',
  info: 'bg-slate-100 text-slate-600',
};

export default function NotificationsPanel({ onClose }: { onClose: () => void }) {
  const { notifications, markNotificationRead } = useData();

  const sorted = [...notifications].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-50 flex flex-col"
    >
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="font-bold text-slate-800">Notifications</h3>
        <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {sorted.map((notif) => {
          const Icon = NOTIF_ICONS[notif.type] || Bell;
          const colorClass = NOTIF_COLORS[notif.type] || 'bg-slate-100 text-slate-600';

          return (
            <div
              key={notif.id}
              className={`p-3 rounded-xl border transition-colors ${
                notif.read ? 'bg-white border-slate-100' : 'bg-amber-50 border-amber-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${colorClass} flex-shrink-0`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-slate-800">{notif.title}</p>
                  <p className="text-xs text-slate-500 mt-1">{notif.message}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] text-slate-400">{notif.date}</span>
                    {!notif.read && (
                      <button
                        onClick={() => markNotificationRead(notif.id)}
                        className="text-[10px] text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1"
                      >
                        <Check size={12} /> Marquer lu
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

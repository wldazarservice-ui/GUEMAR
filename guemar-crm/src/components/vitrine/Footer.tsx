import { Phone, Mail, MapPin, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

const quickLinks = [
  { label: 'Accueil', href: '#accueil' },
  { label: 'Services', href: '#services' },
  { label: 'À Propos', href: '#about' },
  { label: 'Réalisations', href: '#realisations' },
  { label: 'Contact', href: '#contact' },
];

const serviceLinks = [
  { label: 'Management & Conseil', slug: 'management-conseil' },
  { label: 'Immobilier', slug: 'immobilier' },
  { label: 'Commerce / Import Export', slug: 'commerce-import-export' },
  { label: 'Logistique & Transport', slug: 'logistique-transport' },
  { label: 'BTP & Construction', slug: 'btp-services' },
  { label: 'Agriculture & Élevage', slug: 'agriculture-elevage' },
];

export default function Footer() {
  const scrollTo = (href: string) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Column 1: About */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img src="/logo-guemar.jpeg" alt="GUEMAR SARL" className="h-9 rounded-lg bg-white px-2 py-1" />
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              Société multiservice basée à Bamako, Mali. Nous intervenons dans le commerce général,
              le BTP, l'immobilier, la logistique et les services financiers.
            </p>
            <div className="text-xs text-slate-500 space-y-1">
              <p>RCCM : Ma.BKO.2025.B - 10 525</p>
              <p>NINA : 42509191889133Y</p>
            </div>
          </div>

          {/* Column 2: Liens Rapides */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-4">
              Liens Rapides
            </h3>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <button
                    onClick={() => scrollTo(link.href)}
                    className="text-slate-400 text-sm hover:text-amber-400 transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Services */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-4">
              Services
            </h3>
            <ul className="space-y-2.5">
              {serviceLinks.map((s) => (
                <li key={s.slug}>
                  <Link
                    to={`/services/${s.slug}`}
                    className="text-slate-400 text-sm hover:text-amber-400 transition-colors"
                  >
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-4">
              Contact
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-slate-400">
                  <p>+223 73 72 77 77</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-slate-400">guemarsarl@gmail.com</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-slate-400">Bamako, Mali</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-slate-500">
            &copy; 2026 GUEMAR SARL. Tous droits réservés.
          </p>
          <div className="flex items-center gap-4">
            <Link
              to="/mentions-legales"
              className="text-xs text-slate-500 hover:text-slate-400 transition-colors"
            >
              Mentions Légales
            </Link>
            <p className="text-xs text-slate-500">
              Propulsé par <span className="text-amber-400 font-semibold">GUEMAR</span>
            </p>
            <Link to="/admin" className="text-slate-700 hover:text-slate-500 transition-colors">
              <Lock className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

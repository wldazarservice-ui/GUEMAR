import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function MentionsLegales() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-slate-900 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Retour au site</span>
          </Link>
          <h1 className="text-3xl font-bold text-white">Mentions Légales</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* 1. Éditeur du site */}
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">
            1. Éditeur du site
          </h2>
          <div className="text-slate-700 leading-relaxed space-y-1">
            <p><strong>GUEMAR SARL</strong></p>
            <p>Société à Responsabilité Limitée</p>
            <p>Siège social : Bamako, Mali</p>
            <p>RCCM : Ma.BKO.2025.B - 10 525</p>
            <p>NINA : 42509191889133Y</p>
            <p>Téléphone : +223 73 72 77 77</p>
            <p>Email : guemarsarl@gmail.com</p>
          </div>
        </section>

        {/* 2. Directeur de publication */}
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">
            2. Directeur de publication
          </h2>
          <p className="text-slate-700 leading-relaxed">
            Le directeur de la publication est le Gérant de GUEMAR SARL.
          </p>
        </section>

        {/* 3. Hébergement */}
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">
            3. Hébergement
          </h2>
          <div className="text-slate-700 leading-relaxed space-y-1">
            <p><strong>Firebase (Google LLC)</strong></p>
            <p>1600 Amphitheatre Parkway</p>
            <p>Mountain View, CA 94043, États-Unis</p>
            <p>Site web : <a href="https://firebase.google.com" target="_blank" rel="noopener noreferrer" className="text-amber-600 hover:underline">https://firebase.google.com</a></p>
          </div>
        </section>

        {/* 4. Propriété intellectuelle */}
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">
            4. Propriété intellectuelle
          </h2>
          <p className="text-slate-700 leading-relaxed">
            L'ensemble du contenu de ce site (textes, images, graphismes, logo, icônes, sons, logiciels, etc.)
            est la propriété exclusive de GUEMAR SARL ou de ses partenaires et est protégé par les lois
            maliennes et internationales relatives à la propriété intellectuelle. Toute reproduction,
            représentation, modification, publication, adaptation de tout ou partie des éléments du site,
            quel que soit le moyen ou le procédé utilisé, est interdite sans autorisation écrite préalable
            de GUEMAR SARL.
          </p>
        </section>

        {/* 5. Protection des données */}
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">
            5. Protection des données personnelles
          </h2>
          <div className="text-slate-700 leading-relaxed space-y-3">
            <p>
              GUEMAR SARL s'engage à respecter la législation malienne en vigueur concernant la protection
              des données personnelles.
            </p>
            <p>
              Aucune donnée personnelle n'est collectée à votre insu. Les données personnelles éventuellement
              recueillies via les formulaires de contact ne sont utilisées que dans le cadre strict de votre
              demande et ne sont jamais cédées à des tiers sans votre consentement préalable.
            </p>
            <p>
              Conformément à la loi, vous disposez d'un droit d'accès, de rectification et de suppression
              des données vous concernant. Pour exercer ce droit, veuillez nous contacter à l'adresse :
              guemarsarl@gmail.com.
            </p>
          </div>
        </section>

        {/* 6. Cookies */}
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">
            6. Cookies
          </h2>
          <p className="text-slate-700 leading-relaxed">
            Ce site utilise des cookies techniques strictement nécessaires à son bon fonctionnement.
            Ces cookies ne collectent aucune donnée personnelle et ne sont pas utilisés à des fins
            publicitaires ou de suivi. En naviguant sur ce site, vous acceptez l'utilisation de ces
            cookies techniques.
          </p>
        </section>

        {/* 7. Contact */}
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">
            7. Contact
          </h2>
          <div className="text-slate-700 leading-relaxed space-y-1">
            <p>Pour toute question relative aux présentes mentions légales, vous pouvez nous contacter :</p>
            <p className="mt-2">Email : <a href="mailto:guemarsarl@gmail.com" className="text-amber-600 hover:underline">guemarsarl@gmail.com</a></p>
            <p>Téléphone : <a href="tel:+22373727777" className="text-amber-600 hover:underline">+223 73 72 77 77</a></p>
          </div>
        </section>
      </div>

      {/* Footer mini */}
      <div className="border-t border-slate-200 py-6">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs text-slate-400">
            &copy; 2026 GUEMAR SARL. Tous droits réservés.
          </p>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const faqs = [
  {
    q: 'Quels sont les domaines d\'activité de GUEMAR SARL ?',
    a: 'GUEMAR SARL intervient dans 10 domaines : Management & Conseil, Immobilier, Commerce général / Import-Export, Logistique & Transport, Prestation de services, Aviculture / Agriculture / Élevage, Manufacturing, BTP & Services aux particuliers, Distribution & E-Commerce, Communication & Événementiel.',
  },
  {
    q: 'Comment puis-je demander un devis ?',
    a: 'Vous pouvez nous contacter via le formulaire sur notre site, par téléphone au +223 73 72 77 77, par email à guemarsarl@gmail.com ou directement via WhatsApp. Nous vous répondrons sous 24 heures.',
  },
  {
    q: 'Quels modes de paiement acceptez-vous ?',
    a: 'Nous acceptons les paiements en espèces, par Orange Money (73 72 77 77), par virement bancaire et par chèque. Le délai de paiement maximum est de 3 jours après facturation.',
  },
  {
    q: 'Où êtes-vous situés ?',
    a: 'GUEMAR SARL est basée à Bamako, Mali. Nous intervenons sur tout le territoire national et dans la sous-région ouest-africaine pour certains services.',
  },
  {
    q: 'Proposez-vous des services de transport et logistique ?',
    a: 'Oui, nous disposons d\'une flotte de véhicules (camions, utilitaires, engins) pour le transport de marchandises, la logistique d\'approvisionnement et les livraisons sur chantier.',
  },
  {
    q: 'Comment fonctionne votre service immobilier ?',
    a: 'Nous proposons la vente et la location de biens immobiliers (terrains, maisons, appartements, locaux commerciaux). Nous assurons aussi la gestion locative pour les propriétaires.',
  },
];

export default function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="py-20 bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
            Questions <span className="text-[#f27d26]">Fréquentes</span>
          </h2>
          <p className="text-slate-500">
            Trouvez rapidement les réponses à vos questions
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
              >
                <span className="text-sm font-semibold text-slate-800 pr-4">{faq.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-slate-400 flex-shrink-0 transition-transform duration-300 ${
                    open === i ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-4">
                      <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Phone,
  Mail,
  ArrowLeft,
  Briefcase,
  Building2,
  Home,
  Truck,
  Users,
  Wheat,
  Factory,
  HardHat,
  ShoppingBag,
  Megaphone,
} from 'lucide-react';
import Navbar from '../components/vitrine/Navbar';
import Footer from '../components/vitrine/Footer';

interface ServiceData {
  slug: string;
  title: string;
  description: string;
  features: string[];
  icon: React.ElementType;
  color: string;
}

const servicesData: ServiceData[] = [
  {
    slug: 'management-conseil',
    title: 'Management Et Conseil',
    description:
      "Accompagnement stratégique des entreprises maliennes dans leur croissance et leur structuration. Nous offrons des solutions sur mesure en conseil, audit et formation pour optimiser la performance de votre organisation.",
    features: [
      "Conseil en stratégie d'entreprise",
      'Audit organisationnel',
      'Formation et coaching',
      'Gestion de projets',
      'Études de faisabilité',
    ],
    icon: Briefcase,
    color: 'from-cyan-400 to-cyan-600',
  },
  {
    slug: 'immobilier',
    title: 'Immobilier',
    description:
      "Achat, vente et location de biens immobiliers à Bamako et dans tout le Mali. Notre expertise du marché local vous garantit les meilleures opportunités pour vos projets immobiliers.",
    features: [
      'Vente de terrains et maisons',
      'Location résidentielle et commerciale',
      'Gestion locative',
      'Estimation immobilière',
      "Conseil en investissement",
    ],
    icon: Home,
    color: 'from-emerald-400 to-emerald-600',
  },
  {
    slug: 'commerce-import-export',
    title: 'Commerce Général / Import Export',
    description:
      "Import-export de matériaux de construction, produits agro-alimentaires et équipements industriels. Nous connectons le Mali aux marchés internationaux avec des solutions fiables et compétitives.",
    features: [
      'Import de matériaux de construction',
      'Export de produits agricoles',
      'Commerce de gros',
      'Fourniture industrielle',
      'Approvisionnement sur mesure',
    ],
    icon: ShoppingBag,
    color: 'from-amber-400 to-orange-500',
  },
  {
    slug: 'logistique-transport',
    title: 'Logistique Et Transport',
    description:
      "Solutions logistiques complètes avec une flotte de véhicules modernes couvrant tout le territoire malien. Livraison rapide, sécurisée et suivi en temps réel de vos marchandises.",
    features: [
      'Transport de marchandises',
      'Logistique de chantier',
      "Location d'engins",
      'Livraison express',
      'Gestion de flotte',
    ],
    icon: Truck,
    color: 'from-purple-400 to-purple-600',
  },
  {
    slug: 'prestation-services',
    title: 'Prestation de Services Et Insertion Professionnelle',
    description:
      "Mise à disposition de personnel qualifié et services d'insertion professionnelle pour les jeunes et les entreprises. Nous facilitons l'accès à l'emploi et renforcons les compétences locales.",
    features: [
      'Recrutement et placement',
      'Intérim et mise à disposition',
      'Formation professionnelle',
      'Insertion des jeunes',
      'Conseil RH',
    ],
    icon: Users,
    color: 'from-rose-400 to-rose-600',
  },
  {
    slug: 'agriculture-elevage',
    title: 'Aviculture / Agriculture / Élevage',
    description:
      "Production avicole, agriculture moderne et élevage avec des techniques innovantes. Nous contribuons à la sécurité alimentaire du Mali en fournissant des produits de qualité.",
    features: [
      'Aviculture moderne',
      'Culture céréalière',
      'Élevage bovin et ovin',
      "Fourniture d'intrants agricoles",
      'Conseil technique agricole',
    ],
    icon: Wheat,
    color: 'from-green-400 to-green-600',
  },
  {
    slug: 'manufacturing',
    title: 'Manufacturing',
    description:
      "Production et transformation de matériaux et produits finis avec des équipements modernes. Nous garantissons des standards de qualité élevés pour répondre aux besoins du marché local et régional.",
    features: [
      'Fabrication de matériaux',
      'Transformation agro-alimentaire',
      'Production industrielle',
      'Contrôle qualité',
      'Conditionnement et emballage',
    ],
    icon: Factory,
    color: 'from-slate-400 to-slate-600',
  },
  {
    slug: 'btp-services',
    title: 'BTP Et Services aux Particuliers',
    description:
      "Construction, rénovation et services de bâtiment avec des standards de qualité internationaux. De la conception à la livraison, nous assurons un suivi rigoureux de chaque projet.",
    features: [
      'Construction de bâtiments',
      'Rénovation et réhabilitation',
      'Forage de puits',
      'Travaux de terrassement',
      'Électricité et plomberie',
    ],
    icon: HardHat,
    color: 'from-blue-400 to-blue-600',
  },
  {
    slug: 'distribution-ecommerce',
    title: 'Distribution Et E-Commerce',
    description:
      "Distribution de produits et vente en ligne sur tout le territoire malien. Nous modernisons la chaîne de distribution pour offrir un service rapide et fiable à nos clients.",
    features: [
      'Distribution de produits',
      'Vente en ligne',
      'Livraison à domicile',
      'Gestion de stocks',
      'Marketplace B2B',
    ],
    icon: ShoppingBag,
    color: 'from-indigo-400 to-indigo-600',
  },
  {
    slug: 'communication-evenementiel',
    title: 'Communication Et Événementiel',
    description:
      "Organisation d'événements et solutions de communication pour renforcer votre image de marque. Du marketing digital à la gestion de vos événements, nous vous accompagnons.",
    features: [
      "Organisation d'événements",
      "Communication d'entreprise",
      'Marketing digital',
      'Design graphique',
      'Relations publiques',
    ],
    icon: Megaphone,
    color: 'from-pink-400 to-pink-600',
  },
];

export default function ServicePage() {
  const { slug } = useParams<{ slug: string }>();
  const service = servicesData.find((s) => s.slug === slug);

  if (!service) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center px-4">
            <h1 className="text-6xl font-bold text-slate-300 mb-4">404</h1>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Service introuvable</h2>
            <p className="text-slate-500 mb-8">
              Le service que vous recherchez n'existe pas ou a été déplacé.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold shadow-lg hover:shadow-xl transition-all"
              style={{ background: 'linear-gradient(to right, #f27d26, #e06b1a)' }}
            >
              <ArrowLeft className="w-4 h-4" />
              Retour à l'accueil
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const Icon = service.icon;

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Banner */}
      <section
        className="relative pt-32 pb-20 lg:pt-40 lg:pb-28"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }}
      >
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #f27d26, transparent)' }}
          />
          <div
            className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #f27d26, transparent)' }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-8 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour à l'accueil
            </Link>

            <div className="flex items-start gap-6">
              <div
                className={`w-16 h-16 lg:w-20 lg:h-20 rounded-2xl bg-gradient-to-br ${service.color} flex items-center justify-center shadow-2xl flex-shrink-0`}
              >
                <Icon className="w-8 h-8 lg:w-10 lg:h-10 text-white" />
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
                  {service.title}
                </h1>
                <p className="text-lg lg:text-xl text-slate-300 max-w-3xl leading-relaxed">
                  {service.description}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
              Nos prestations en{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-amber-600">
                {service.title}
              </span>
            </h2>
            <p className="text-slate-600 max-w-xl mx-auto">
              Découvrez l'ensemble de nos services spécialisés dans ce domaine.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {service.features.map((feature, index) => (
              <motion.div
                key={feature}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="flex items-start gap-4 bg-white rounded-xl p-6 shadow-sm border border-slate-100 hover:shadow-md hover:border-amber-200 transition-all"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #f27d26, #e06b1a)' }}
                >
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{feature}</h3>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center rounded-3xl p-10 lg:p-16 shadow-xl"
            style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }}
          >
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
              Intéressé par nos services ?
            </h2>
            <p className="text-slate-300 mb-8 max-w-lg mx-auto">
              Contactez-nous dès maintenant pour obtenir un devis personnalisé et gratuit adapté à vos besoins.
            </p>
            <Link
              to="/#contact"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all"
              style={{ background: 'linear-gradient(to right, #f27d26, #e06b1a)' }}
            >
              Demander un devis
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Contact Info Section */}
      <section className="py-12 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Contactez-nous</h2>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
            <a
              href="tel:+22373727777"
              className="flex items-center gap-3 text-slate-700 hover:text-amber-600 transition-colors"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #f27d26, #e06b1a)' }}
              >
                <Phone className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Téléphone</p>
                <p className="font-semibold">+223 73 72 77 77</p>
              </div>
            </a>
            <a
              href="mailto:guemarsarl@gmail.com"
              className="flex items-center gap-3 text-slate-700 hover:text-amber-600 transition-colors"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #f27d26, #e06b1a)' }}
              >
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Email</p>
                <p className="font-semibold">guemarsarl@gmail.com</p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Back Link */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-slate-500 hover:text-amber-600 font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à l'accueil
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

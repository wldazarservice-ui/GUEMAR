import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Home,
  ShoppingBag,
  Truck,
  Users,
  Wheat,
  Factory,
  HardHat,
  Megaphone,
  ArrowRight,
} from 'lucide-react';

const services = [
  {
    icon: Briefcase,
    title: 'Management Et Conseil',
    slug: 'management-conseil',
    description:
      "Accompagnement stratégique des entreprises, audit organisationnel, formation et gestion de projets.",
    image: 'https://images.unsplash.com/photo-1573164574511-73c773193279?w=400&q=80',
  },
  {
    icon: Home,
    title: 'Immobilier',
    slug: 'immobilier',
    description:
      "Vente, location et gestion immobilière. Résidences, bureaux et espaces commerciaux à Bamako.",
    image: 'https://images.unsplash.com/photo-1571946187714-67f9fbd7a55b?w=400&q=80',
  },
  {
    icon: ShoppingBag,
    title: 'Commerce Général / Import Export',
    slug: 'commerce-import-export',
    description:
      "Import/export de matériaux de construction, produits agro-alimentaires et équipements industriels.",
    image: 'https://images.unsplash.com/photo-1611224111800-0eaf3e53aa45?w=400&q=80',
  },
  {
    icon: Truck,
    title: 'Logistique Et Transport',
    slug: 'logistique-transport',
    description:
      "Transport de marchandises, logistique intégrée et solutions de livraison sur tout le territoire.",
    image: 'https://images.unsplash.com/photo-1592838064575-70ed626d3a0e?w=400&q=80',
  },
  {
    icon: Users,
    title: 'Prestation de Services',
    slug: 'prestation-services',
    description:
      "Mise à disposition de personnel qualifié, recrutement, intérim et insertion professionnelle.",
    image: 'https://images.unsplash.com/photo-1616129905084-ce018da468e0?w=400&q=80',
  },
  {
    icon: Wheat,
    title: 'Agriculture / Élevage',
    slug: 'agriculture-elevage',
    description:
      "Production avicole, agriculture moderne et élevage avec des techniques innovantes.",
    image: 'https://images.unsplash.com/photo-1473605768212-7e1f2c756179?w=400&q=80',
  },
  {
    icon: Factory,
    title: 'Manufacturing',
    slug: 'manufacturing',
    description:
      "Production et transformation de matériaux et produits finis avec des équipements modernes.",
    image: 'https://images.unsplash.com/photo-1599765824376-a87eb981b2ee?w=400&q=80',
  },
  {
    icon: HardHat,
    title: 'BTP & Construction',
    slug: 'btp-services',
    description:
      "Construction, rénovation, forage et services de bâtiment avec des standards internationaux.",
    image: 'https://images.unsplash.com/photo-1672390849364-fa3cd700f072?w=400&q=80',
  },
  {
    icon: ShoppingBag,
    title: 'Distribution & E-Commerce',
    slug: 'distribution-ecommerce',
    description:
      "Distribution de produits, vente en ligne, livraison à domicile et marketplace B2B.",
    image: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=400&q=80',
  },
  {
    icon: Megaphone,
    title: 'Communication & Événementiel',
    slug: 'communication-evenementiel',
    description:
      "Organisation d'événements, marketing digital, design graphique et relations publiques.",
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=80',
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function ServicesSection() {
  return (
    <section id="services" className="py-20 lg:py-28 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span
            className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
            style={{ backgroundColor: 'rgba(242, 125, 38, 0.1)', color: '#f27d26' }}
          >
            Ce que nous faisons
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-4">
            Nos{' '}
            <span
              className="text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(to right, #f5a623, #f27d26)' }}
            >
              Services
            </span>
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Une gamme complète de services pour répondre à tous vos besoins professionnels au Mali et dans la sous-région.
          </p>
        </motion.div>

        {/* Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.slug}
                variants={cardVariants}
              >
                <Link
                  to={`/services/${service.slug}`}
                  className="group block bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full"
                >
                  {/* Service Image */}
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={service.image}
                      alt={service.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    {/* Icon overlay */}
                    <div
                      className="absolute bottom-4 left-4 w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
                      style={{ backgroundColor: '#f27d26' }}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-orange-600 transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed mb-5">
                      {service.description}
                    </p>
                    <span
                      className="inline-flex items-center gap-1.5 font-semibold text-sm group-hover:gap-3 transition-all"
                      style={{ color: '#f27d26' }}
                    >
                      En savoir plus
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

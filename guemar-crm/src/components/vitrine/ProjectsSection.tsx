import { motion } from 'framer-motion';

interface Project {
  title: string;
  category: string;
  description: string;
  image: string;
}

const projects: Project[] = [
  {
    title: 'Construction Villa Moderne',
    category: 'BTP',
    description:
      'Conception et construction de villas modernes avec des matériaux de haute qualité à Bamako.',
    image: 'https://images.unsplash.com/photo-1637459297323-9addee479e0c?w=600&q=80',
  },
  {
    title: 'Fourniture Matériaux BTP',
    category: 'Commerce',
    description:
      "Approvisionnement en matériaux de construction pour des chantiers d'envergure au Mali.",
    image: 'https://images.unsplash.com/photo-1672390849364-fa3cd700f072?w=600&q=80',
  },
  {
    title: 'Aménagement Bureau',
    category: 'Immobilier',
    description:
      "Aménagement d'espaces de travail modernes et fonctionnels pour entreprises.",
    image: 'https://images.unsplash.com/photo-1543414347-1c348021f279?w=600&q=80',
  },
  {
    title: 'Transport Logistique',
    category: 'Logistique',
    description:
      'Solutions de transport et logistique intégrées pour la distribution sur tout le territoire.',
    image: 'https://images.unsplash.com/photo-1592838064575-70ed626d3a0e?w=600&q=80',
  },
  {
    title: 'Projet Agricole',
    category: 'Agriculture',
    description:
      "Développement de projets agricoles modernes avec techniques d'irrigation avancées.",
    image: 'https://images.unsplash.com/photo-1473605768212-7e1f2c756179?w=600&q=80',
  },
  {
    title: 'Immobilier Résidentiel',
    category: 'Immobilier',
    description:
      'Programmes résidentiels de standing avec finitions haut de gamme et espaces verts.',
    image: 'https://images.unsplash.com/photo-1600168092637-6ef310988576?w=600&q=80',
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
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

export default function ProjectsSection() {
  return (
    <section id="realisations" className="py-20 lg:py-28" style={{ backgroundColor: '#f8fafc' }}>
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
            Notre portfolio
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-4">
            Nos{' '}
            <span
              className="text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(to right, #f5a623, #f27d26)' }}
            >
              Réalisations
            </span>
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Découvrez une sélection de nos projets récents à travers le Mali.
          </p>
        </motion.div>

        {/* Projects Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          {projects.map((project) => (
            <motion.div
              key={project.title}
              variants={cardVariants}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:scale-[1.02] transition-all duration-300"
            >
              {/* Image */}
              <div className="relative overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {/* Category badge */}
                <div className="absolute top-4 left-4">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-semibold text-white"
                    style={{ backgroundColor: 'rgba(242, 125, 38, 0.9)' }}
                  >
                    {project.category}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-orange-600 transition-colors">
                  {project.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {project.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

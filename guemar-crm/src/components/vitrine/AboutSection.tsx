import { motion } from 'framer-motion';
import { Building2, MapPin, Users, Handshake } from 'lucide-react';

const stats = [
  {
    icon: Building2,
    value: '10+',
    label: "Secteurs d'activité",
  },
  {
    icon: MapPin,
    value: 'Bamako',
    label: 'Mali',
  },
  {
    icon: Users,
    value: 'Équipe',
    label: 'dédiée',
  },
  {
    icon: Handshake,
    value: 'Partenaires',
    label: 'fiables',
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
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
            À propos
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4" style={{ color: '#0f172a' }}>
            Qui{' '}
            <span
              className="text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(to right, #f5a623, #f27d26)' }}
            >
              Sommes-Nous
            </span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left: Text Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            <div className="space-y-5 leading-relaxed mb-8" style={{ color: '#475569' }}>
              <p className="text-lg">
                <strong style={{ color: '#0f172a' }}>GUEMAR SARL</strong> est une société multiservice
                basée à Bamako, au Mali, qui intervient dans plus de 10 secteurs d'activité stratégiques
                pour le développement économique de la région.
              </p>
              <p>
                Du BTP à l'immobilier, du commerce général à la logistique, en passant par l'agriculture,
                le manufacturing, la communication et les services aux entreprises, nous offrons une
                gamme complète de solutions adaptées aux besoins du marché malien et de la sous-région
                ouest-africaine.
              </p>
              <p>
                Notre mission est d'accompagner nos clients avec professionnalisme, intégrité et
                innovation. Nous combinons une connaissance approfondie du terrain local avec des
                standards de qualité internationaux pour garantir la réussite de chaque projet.
              </p>
              <p>
                Avec une équipe de professionnels dévoués et un réseau de partenaires de confiance,
                GUEMAR SARL s'engage à être un acteur clé du développement économique au Mali.
              </p>
            </div>

            {/* Accent bar */}
            <div
              className="w-20 h-1 rounded-full"
              style={{ backgroundColor: '#f27d26' }}
            />
          </motion.div>

          {/* Right: Image */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1614317354806-860a3bf79069?w=800&q=80"
                alt="Équipe de construction en Afrique"
                className="rounded-2xl shadow-2xl w-full h-[400px] lg:h-[500px] object-cover"
              />
              {/* Decorative accent border */}
              <div
                className="absolute -bottom-4 -right-4 w-full h-full rounded-2xl -z-10"
                style={{ border: '2px solid #f27d26', opacity: 0.3 }}
              />
            </div>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-20"
        >
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="text-center p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-lg hover:border-orange-200 transition-all duration-300"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: 'rgba(242, 125, 38, 0.1)' }}
                >
                  <Icon className="w-6 h-6" style={{ color: '#f27d26' }} />
                </div>
                <div className="text-xl font-bold mb-1" style={{ color: '#0f172a' }}>
                  {stat.value}
                </div>
                <p className="text-sm font-medium" style={{ color: '#64748b' }}>
                  {stat.label}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

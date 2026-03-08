import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import CountUp from 'react-countup';
import { heroService, statsService, nominationService } from '../services/heroService';
import { FIELD_COLORS, FIELD_ICONS } from '../utils/constants';

const Petals = () => {
  const petals = useMemo(() => Array.from({ length: 15 }, (_, i) => ({
    id: i,
    x: `${Math.random() * 100}%`,
    delay: `${Math.random() * 10}s`,
    duration: `${8 + Math.random() * 12}s`,
    size: 10 + Math.random() * 15,
  })), []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {petals.map((p) => (
        <div key={p.id} className="petal" style={{ '--x': p.x, '--delay': p.delay, '--duration': p.duration, width: p.size, height: p.size }} />
      ))}
    </div>
  );
};

const HeroCard = ({ hero }) => (
  <Link to={`/hero/${hero.slug}`} className="hero-card group min-w-[280px] max-w-[320px] flex-shrink-0">
    <div className="h-48 bg-gradient-to-br from-pink-500/20 to-purple-500/20 relative overflow-hidden">
      {hero.images?.portrait ? (
        <img src={hero.images.portrait} alt={hero.name} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-6xl opacity-30">
          {FIELD_ICONS[hero.field] || '🌸'}
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-transparent to-transparent" />
      <span className={`badge ${FIELD_COLORS[hero.field]} absolute top-3 right-3`}>{hero.field}</span>
    </div>
    <div className="p-5">
      <h3 className="font-display text-lg font-bold text-white group-hover:text-pink-400 transition">{hero.name}</h3>
      <p className="text-xs text-gray-400 mt-1">{hero.birthYear}{hero.deathYear ? ` — ${hero.deathYear}` : ''} • {hero.country}</p>
      <p className="text-sm text-gray-300 mt-2 line-clamp-2">{hero.tagline}</p>
    </div>
  </Link>
);

export default function Landing() {
  const [featured, setFeatured] = useState([]);
  const [heroOfDay, setHeroOfDay] = useState(null);
  const [stats, setStats] = useState({ heroes: 0, users: 0, nominations: 0, votes: 0 });
  const [trending, setTrending] = useState([]);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 150]);

  useEffect(() => {
    heroService.getFeatured().then(r => setFeatured(r.data.data)).catch(() => {});
    heroService.getToday().then(r => setHeroOfDay(r.data.data)).catch(() => {});
    statsService.getOverview().then(r => setStats(r.data.data)).catch(() => {});
    nominationService.getTrending().then(r => setTrending(r.data.data)).catch(() => {});
  }, []);

  return (
    <div className="relative">
      <Petals />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-pink-500/10 blur-[100px]" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-purple-500/10 blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 rounded-full bg-amber-500/5 blur-[80px]" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="text-sm uppercase tracking-[0.3em] text-pink-400 font-semibold">Women's History Timeline</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-6 text-5xl sm:text-7xl lg:text-8xl font-display font-bold leading-tight"
          >
            <span className="gradient-text">Unsung</span>
            <br />
            <span className="text-white">Heroes</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-6 text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed"
          >
            Discover the women who shaped our world but never got the spotlight.
            Explore their stories, nominate your heroes, and celebrate history.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/timeline" className="btn-primary text-lg px-8 py-4">
              Explore Timeline ✨
            </Link>
            <Link to="/nominate" className="btn-secondary text-lg px-8 py-4">
              Nominate a Hero
            </Link>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 border-2 border-white/20 rounded-full flex items-start justify-center pt-2">
            <div className="w-1.5 h-3 bg-pink-400 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* Live Counter Stats */}
      <section className="relative z-10 py-16 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'Women Celebrated', value: stats.heroes || 50, icon: '👩' },
            { label: 'Countries', value: 25, icon: '🌍' },
            { label: 'Centuries Covered', value: 20, icon: '📜' },
            { label: 'Community Members', value: stats.users || 100, icon: '💜' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-6 text-center hover:scale-105 transition-transform duration-300"
            >
              <span className="text-3xl">{stat.icon}</span>
              <div className="text-3xl font-bold gradient-text mt-2">
                <CountUp end={stat.value} duration={2.5} enableScrollSpy scrollSpyOnce />+
              </div>
              <p className="text-sm text-gray-400 mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Heroes Carousel */}
      <section className="relative z-10 py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-center mb-2">
              Featured <span className="gradient-text">Heroes</span>
            </h2>
            <p className="text-gray-400 text-center mb-10">Women who shaped our world</p>
          </motion.div>

          <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory px-4">
            {featured.map((hero, i) => (
              <motion.div
                key={hero._id || i}
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="snap-start"
              >
                <HeroCard hero={hero} />
              </motion.div>
            ))}
            {featured.length === 0 && Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="hero-card min-w-[280px] animate-pulse">
                <div className="h-48 bg-white/5" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-white/10 rounded w-3/4" />
                  <div className="h-3 bg-white/5 rounded w-1/2" />
                  <div className="h-4 bg-white/5 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Today in Her History */}
      {heroOfDay && (
        <section className="relative z-10 py-16 px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="glass rounded-3xl overflow-hidden">
              <div className="md:flex">
                <div className="md:w-1/3 h-64 md:h-auto bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center text-8xl overflow-hidden">
                  {heroOfDay.images?.portrait ? (
                    <img src={heroOfDay.images.portrait} alt={heroOfDay.name} className="w-full h-full object-cover" />
                  ) : (
                    FIELD_ICONS[heroOfDay.field] || '🌸'
                  )}
                </div>
                <div className="p-8 md:w-2/3">
                  <span className="text-xs uppercase tracking-widest text-pink-400">Today in Her History</span>
                  <h3 className="font-display text-2xl font-bold mt-2">{heroOfDay.name}</h3>
                  <p className="text-gray-400 text-sm mt-1">{heroOfDay.birthYear}{heroOfDay.deathYear ? ` — ${heroOfDay.deathYear}` : ''} • {heroOfDay.country}</p>
                  <p className="text-gray-300 mt-4 line-clamp-3">{heroOfDay.shortBio || heroOfDay.tagline}</p>
                  <Link to={`/hero/${heroOfDay.slug}`} className="inline-block mt-4 text-pink-400 hover:text-pink-300 font-semibold transition">
                    Read her story →
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="relative z-10 py-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-12">
            How It <span className="gradient-text">Works</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: '🔍', title: 'Explore', desc: 'Browse our interactive timeline of remarkable women across history, fields, and countries.' },
              { step: '02', icon: '✍️', title: 'Nominate', desc: 'Know an unsung hero? Submit her story and help our community grow.' },
              { step: '03', icon: '🗳️', title: 'Vote & Share', desc: 'React, vote, and share stories to amplify women who deserve recognition.' },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="glass rounded-2xl p-8 group hover:scale-105 transition-all duration-300"
              >
                <span className="text-5xl block mb-4">{item.icon}</span>
                <span className="text-xs font-bold text-pink-400 tracking-widest">STEP {item.step}</span>
                <h3 className="font-display text-xl font-bold mt-2">{item.title}</h3>
                <p className="text-gray-400 text-sm mt-3 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-pink-600/20 to-purple-600/20 blur-xl" />
            <div className="relative glass rounded-3xl p-10 sm:p-14 text-center">
              <span className="text-4xl block mb-4">🌸</span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Know an <span className="gradient-text">Unsung Hero</span>?
              </h2>
              <p className="text-gray-300 mt-4 max-w-lg mx-auto">
                Help us build the world's most comprehensive timeline of remarkable women.
                Nominate someone who deserves to be remembered.
              </p>
              <Link to="/nominate" className="btn-primary inline-block mt-8 text-lg px-8 py-4">
                Nominate Her Now ✨
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

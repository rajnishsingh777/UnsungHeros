import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { heroService } from '../services/heroService';
import { FIELDS, ERAS, FIELD_COLORS, FIELD_ICONS } from '../utils/constants';
import Loader from '../components/common/Loader';

export default function Explore() {
  const [heroes, setHeroes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ field: '', era: '', search: '' });
  const [view, setView] = useState('grid');
  const [sort, setSort] = useState('-voteCount');

  useEffect(() => {
    setLoading(true);
    const params = { limit: 50, sort };
    if (filters.field) params.field = filters.field;
    if (filters.era) params.era = filters.era;
    if (filters.search) params.search = filters.search;
    heroService.getAll(params)
      .then(r => setHeroes(r.data.data.heroes))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters, sort]);

  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl sm:text-5xl font-bold">
            <span className="gradient-text">Explore</span> Heroes
          </h1>
          <p className="text-gray-400 mt-3">Discover women from every corner of the world</p>
        </div>

        {/* Search & Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <input type="text" placeholder="Search heroes..." value={filters.search}
              onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} className="input-field pl-10" />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">🔍</span>
          </div>
          <select value={filters.field} onChange={e => setFilters(f => ({ ...f, field: e.target.value }))} className="input-field !w-auto">
            <option value="">All Fields</option>
            {FIELDS.map(f => <option key={f}>{f}</option>)}
          </select>
          <select value={filters.era} onChange={e => setFilters(f => ({ ...f, era: e.target.value }))} className="input-field !w-auto">
            <option value="">All Eras</option>
            {ERAS.map(e => <option key={e}>{e}</option>)}
          </select>
          <select value={sort} onChange={e => setSort(e.target.value)} className="input-field !w-auto">
            <option value="-voteCount">Most Voted</option>
            <option value="-viewCount">Most Viewed</option>
            <option value="-createdAt">Newest</option>
            <option value="birthYear">Oldest</option>
            <option value="name">A-Z</option>
          </select>
          <div className="flex gap-1">
            <button onClick={() => setView('grid')} className={`px-3 py-2 rounded-lg text-sm ${view === 'grid' ? 'bg-pink-500/20 text-pink-300' : 'text-gray-400'}`}>▦</button>
            <button onClick={() => setView('list')} className={`px-3 py-2 rounded-lg text-sm ${view === 'list' ? 'bg-pink-500/20 text-pink-300' : 'text-gray-400'}`}>☰</button>
          </div>
        </div>

        {loading ? <Loader /> : (
          <>
            {view === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {heroes.map((hero, i) => (
                  <motion.div key={hero._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ delay: i * 0.03 }}>
                    <Link to={`/hero/${hero.slug}`} className="hero-card block h-full">
                      <div className="h-40 bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center text-5xl relative">
                        {hero.images?.portrait ? <img src={hero.images.portrait} alt={hero.name} className="w-full h-full object-cover" /> : FIELD_ICONS[hero.field] || '🌸'}
                        <span className={`badge ${FIELD_COLORS[hero.field]} absolute top-3 right-3 text-[10px]`}>{hero.field}</span>
                      </div>
                      <div className="p-4">
                        <h3 className="font-display font-bold text-white">{hero.name}</h3>
                        <p className="text-xs text-gray-400 mt-1">{hero.birthYear} • {hero.country}</p>
                        <p className="text-sm text-gray-300 mt-2 line-clamp-2">{hero.tagline}</p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {heroes.map((hero, i) => (
                  <Link key={hero._id} to={`/hero/${hero.slug}`} className="glass rounded-xl p-4 flex items-center gap-4 hover:bg-white/5 transition group">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center text-xl flex-shrink-0">{FIELD_ICONS[hero.field] || '🌸'}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white group-hover:text-pink-400 transition">{hero.name}</h3>
                      <p className="text-xs text-gray-400">{hero.birthYear} • {hero.country} • {hero.era}</p>
                    </div>
                    <span className={`badge ${FIELD_COLORS[hero.field]} hidden sm:block`}>{hero.field}</span>
                    <span className="text-sm text-gray-400">✨ {hero.voteCount || 0}</span>
                  </Link>
                ))}
              </div>
            )}
            {heroes.length === 0 && (
              <div className="text-center py-20">
                <span className="text-6xl block mb-4">🔍</span>
                <h3 className="text-xl font-bold">No heroes found</h3>
                <p className="text-gray-400 mt-2">Try different filters</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

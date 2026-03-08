import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { heroService } from '../services/heroService';
import { FIELDS, ERAS, FIELD_COLORS, FIELD_ICONS } from '../utils/constants';
import Loader from '../components/common/Loader';

export default function Timeline() {
  const [heroes, setHeroes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ field: '', era: '', search: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 12 };
    if (filters.field) params.field = filters.field;
    if (filters.era) params.era = filters.era;
    if (filters.search) params.search = filters.search;

    heroService.getAll(params)
      .then(r => {
        setHeroes(r.data.data.heroes);
        setTotalPages(r.data.data.pagination.pages);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters, page]);

  const clearFilters = () => { setFilters({ field: '', era: '', search: '' }); setPage(1); };

  const randomHero = () => {
    if (heroes.length > 0) {
      const r = heroes[Math.floor(Math.random() * heroes.length)];
      window.location.href = `/hero/${r.slug}`;
    }
  };

  return (
    <div className="min-h-screen relative">
      {/* Header */}
      <div className="relative py-16 text-center px-4">
        <div className="absolute inset-0 bg-gradient-to-b from-pink-500/5 to-transparent" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <h1 className="font-display text-4xl sm:text-5xl font-bold">
            The <span className="gradient-text">Timeline</span>
          </h1>
          <p className="text-gray-400 mt-4">Journey through centuries of extraordinary women</p>

          {/* Search */}
          <div className="mt-8 relative max-w-xl mx-auto">
            <input
              type="text"
              placeholder="Search by name, field, or keyword..."
              value={filters.search}
              onChange={e => { setFilters(f => ({ ...f, search: e.target.value })); setPage(1); }}
              className="input-field pl-12 !rounded-2xl"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">🔍</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-20">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 flex-shrink-0">
            <div className="glass rounded-2xl p-6 sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">Filters</h3>
                {(filters.field || filters.era) && (
                  <button onClick={clearFilters} className="text-xs text-pink-400 hover:text-pink-300">Clear all</button>
                )}
              </div>

              <div className="mb-6">
                <label className="text-xs text-gray-400 uppercase tracking-wider block mb-2">Field</label>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {FIELDS.map(f => (
                    <button key={f}
                      onClick={() => { setFilters(prev => ({ ...prev, field: prev.field === f ? '' : f })); setPage(1); }}
                      className={`w-full text-left px-3 py-2 text-sm rounded-lg transition ${filters.field === f ? 'bg-pink-500/20 text-pink-300' : 'text-gray-400 hover:bg-white/5'}`}
                    >
                      {FIELD_ICONS[f]} {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="text-xs text-gray-400 uppercase tracking-wider block mb-2">Era</label>
                <div className="space-y-1">
                  {ERAS.map(e => (
                    <button key={e}
                      onClick={() => { setFilters(prev => ({ ...prev, era: prev.era === e ? '' : e })); setPage(1); }}
                      className={`w-full text-left px-3 py-2 text-sm rounded-lg transition ${filters.era === e ? 'bg-pink-500/20 text-pink-300' : 'text-gray-400 hover:bg-white/5'}`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={randomHero} className="btn-secondary w-full text-sm !py-2">🎲 Surprise Me</button>
            </div>
          </aside>

          {/* Timeline Content */}
          <div className="flex-1">
            {/* Active filters */}
            {(filters.field || filters.era) && (
              <div className="flex flex-wrap gap-2 mb-6">
                {filters.field && (
                  <span className="badge bg-pink-500/20 text-pink-300 flex items-center gap-1">
                    {filters.field}
                    <button onClick={() => setFilters(f => ({ ...f, field: '' }))} className="ml-1 hover:text-white">×</button>
                  </span>
                )}
                {filters.era && (
                  <span className="badge bg-purple-500/20 text-purple-300 flex items-center gap-1">
                    {filters.era}
                    <button onClick={() => setFilters(f => ({ ...f, era: '' }))} className="ml-1 hover:text-white">×</button>
                  </span>
                )}
              </div>
            )}

            {loading ? <Loader /> : (
              <>
                <div className="relative">
                  <div className="timeline-line hidden md:block" />
                  <div className="space-y-8">
                    {heroes.map((hero, i) => (
                      <motion.div
                        key={hero._id}
                        initial={{ opacity: 0, x: i % 2 === 0 ? -50 : 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: '-50px' }}
                        transition={{ duration: 0.5, delay: 0.05 }}
                        className={`flex items-center gap-6 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
                      >
                        <div className={`flex-1 ${i % 2 === 0 ? 'md:text-right' : ''}`}>
                          <Link to={`/hero/${hero.slug}`} className="hero-card block p-5">
                            <div className="flex items-start gap-4">
                              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex-shrink-0 flex items-center justify-center text-2xl overflow-hidden">
                                {hero.images?.portrait ? (
                                  <img src={hero.images.portrait} alt={hero.name} className="w-full h-full object-cover" />
                                ) : FIELD_ICONS[hero.field] || '🌸'}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="font-display text-lg font-bold text-white">{hero.name}</h3>
                                  <span className={`badge ${FIELD_COLORS[hero.field]} text-[10px]`}>{hero.field}</span>
                                </div>
                                <p className="text-xs text-gray-400 mt-1">
                                  {hero.birthYear}{hero.deathYear ? `–${hero.deathYear}` : ''} • {hero.country} • {hero.era}
                                </p>
                                <p className="text-sm text-gray-300 mt-2 line-clamp-2">{hero.tagline}</p>
                                <div className="flex items-center gap-3 mt-3 text-xs text-gray-500">
                                  <span>✨ {hero.voteCount || 0}</span>
                                  <span>👁 {hero.viewCount || 0}</span>
                                </div>
                              </div>
                            </div>
                          </Link>
                        </div>
                        {/* Center dot */}
                        <div className="hidden md:block w-4 h-4 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 border-4 border-dark-950 z-10 flex-shrink-0" />
                        <div className="flex-1 hidden md:block" />
                      </motion.div>
                    ))}
                  </div>
                </div>

                {heroes.length === 0 && (
                  <div className="text-center py-20">
                    <span className="text-6xl block mb-4">🔍</span>
                    <h3 className="text-xl font-bold">No heroes found</h3>
                    <p className="text-gray-400 mt-2">Try adjusting your filters</p>
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center gap-2 mt-12">
                    {Array.from({ length: totalPages }, (_, i) => (
                      <button key={i}
                        onClick={() => setPage(i + 1)}
                        className={`w-10 h-10 rounded-lg text-sm font-semibold transition ${page === i + 1 ? 'bg-pink-500 text-white' : 'glass text-gray-400 hover:text-white'}`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

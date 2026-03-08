import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { heroService, nominationService, statsService } from '../services/heroService';
import { FIELD_ICONS, FIELD_COLORS, REACTIONS } from '../utils/constants';
import Loader from '../components/common/Loader';

export default function Vote() {
  const [trending, setTrending] = useState([]);
  const [trendingNoms, setTrendingNoms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      statsService.getTrending().then(r => setTrending(r.data.data)).catch(() => {}),
      nominationService.getTrending().then(r => setTrendingNoms(r.data.data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="font-display text-4xl sm:text-5xl font-bold">
            <span className="gradient-text">Vote</span> & React
          </h1>
          <p className="text-gray-400 mt-3">Celebrate the heroes who inspire you</p>
        </div>

        {/* Trending Heroes Leaderboard */}
        <section className="mb-16">
          <h2 className="font-display text-2xl font-bold mb-6">🔥 Trending Heroes</h2>
          <div className="space-y-3">
            {trending.map((hero, i) => (
              <motion.div key={hero._id} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                <Link to={`/hero/${hero.slug}`} className="glass rounded-xl p-4 flex items-center gap-4 hover:bg-white/5 transition group">
                  <span className={`text-2xl font-bold w-10 text-center ${i < 3 ? 'gradient-text' : 'text-gray-500'}`}>
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                  </span>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center text-xl flex-shrink-0">
                    {FIELD_ICONS[hero.field] || '🌸'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white group-hover:text-pink-400 transition truncate">{hero.name}</h3>
                    <p className="text-xs text-gray-400">{hero.field} • {hero.country}</p>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span>✨ {hero.voteCount || 0}</span>
                    <span>👁 {hero.viewCount || 0}</span>
                  </div>
                </Link>
              </motion.div>
            ))}
            {trending.length === 0 && (
              <div className="text-center py-10 text-gray-400">
                <p>No trending heroes yet. Start exploring and voting!</p>
              </div>
            )}
          </div>
        </section>

        {/* Trending Nominations */}
        <section>
          <h2 className="font-display text-2xl font-bold mb-6">📋 Trending Nominations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trendingNoms.map((nom, i) => (
              <motion.div key={nom._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="glass rounded-xl p-6 hover:scale-[1.01] transition-transform">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-bold">{nom.heroName}</h3>
                    <p className="text-xs text-gray-400 mt-1">{nom.field || 'Unknown'} • {nom.country || 'Unknown'}</p>
                  </div>
                  <span className="badge bg-green-500/20 text-green-300 flex-shrink-0">
                    👍 {nom.upvoteCount || 0}
                  </span>
                </div>
                <p className="text-sm text-gray-300 mt-3 line-clamp-3">{nom.whyUnsung}</p>
                <div className="flex items-center gap-2 mt-4">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-[10px] font-bold">
                    {nom.nominatedBy?.username?.[0]?.toUpperCase() || '?'}
                  </div>
                  <span className="text-xs text-gray-400">by {nom.nominatedBy?.username || 'anonymous'}</span>
                </div>
              </motion.div>
            ))}
            {trendingNoms.length === 0 && (
              <div className="text-center py-10 text-gray-400 col-span-2">
                <p>No nominations yet. <Link to="/nominate" className="text-pink-400 hover:text-pink-300">Be the first!</Link></p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

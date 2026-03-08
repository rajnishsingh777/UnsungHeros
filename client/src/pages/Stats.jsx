import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { statsService } from '../services/heroService';
import Loader from '../components/common/Loader';
import CountUp from 'react-countup';

const COLORS = ['#ec4899', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#14b8a6', '#f97316', '#84cc16', '#a855f7', '#e11d48'];

export default function Stats() {
  const [overview, setOverview] = useState(null);
  const [byField, setByField] = useState([]);
  const [byEra, setByEra] = useState([]);
  const [growth, setGrowth] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      statsService.getOverview().then(r => setOverview(r.data.data)),
      statsService.getByField().then(r => setByField(r.data.data)),
      statsService.getByEra().then(r => setByEra(r.data.data)),
    ]).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="font-display text-4xl sm:text-5xl font-bold">
            <span className="gradient-text">Statistics</span>
          </h1>
          <p className="text-gray-400 mt-3">A data-driven look at women's history</p>
        </div>

        {/* Overview Cards */}
        {overview && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {[
              { label: 'Heroes', value: overview.heroes, icon: '👩', color: 'from-pink-500/20 to-rose-500/20' },
              { label: 'Nominations', value: overview.nominations, icon: '📋', color: 'from-purple-500/20 to-violet-500/20' },
              { label: 'Community', value: overview.users, icon: '👥', color: 'from-cyan-500/20 to-blue-500/20' },
              { label: 'Reactions', value: overview.votes, icon: '✨', color: 'from-amber-500/20 to-orange-500/20' },
            ].map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className={`glass rounded-2xl p-6 text-center bg-gradient-to-br ${stat.color}`}>
                <span className="text-3xl">{stat.icon}</span>
                <div className="text-3xl font-bold text-white mt-2">
                  <CountUp end={stat.value} duration={2} enableScrollSpy scrollSpyOnce />
                </div>
                <p className="text-sm text-gray-400 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* By Field - Pie Chart */}
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            className="glass rounded-2xl p-6">
            <h3 className="font-display text-xl font-bold mb-4">Heroes by Field</h3>
            {byField.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={byField.map(d => ({ name: d._id, value: d.count }))} dataKey="value" nameKey="name"
                    cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {byField.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(236,72,153,0.3)', borderRadius: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-gray-400 text-center py-10">No data yet</p>}
          </motion.div>

          {/* By Era - Bar Chart */}
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            className="glass rounded-2xl p-6">
            <h3 className="font-display text-xl font-bold mb-4">Heroes by Era</h3>
            {byEra.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={byEra.map(d => ({ name: d._id, count: d.count }))}>
                  <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} angle={-30} textAnchor="end" height={60} />
                  <YAxis tick={{ fill: '#9ca3af' }} />
                  <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(236,72,153,0.3)', borderRadius: '12px' }} />
                  <Bar dataKey="count" fill="#ec4899" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-gray-400 text-center py-10">No data yet</p>}
          </motion.div>
        </div>

        {/* Gap Analysis CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="mt-12 glass rounded-2xl p-8 text-center bg-gradient-to-r from-pink-500/5 to-purple-500/5">
          <h3 className="font-display text-2xl font-bold">Help Us Fill the Gaps!</h3>
          <p className="text-gray-400 mt-2">Some fields and eras are underrepresented. Help us tell every story.</p>
          <Link to="/nominate" className="btn-primary inline-block mt-6">Nominate a Hero 🌸</Link>
        </motion.div>
      </div>
    </div>
  );
}

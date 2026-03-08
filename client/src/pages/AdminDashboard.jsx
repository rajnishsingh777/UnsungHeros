import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { adminService, nominationService, heroService } from '../services/heroService';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [nominations, setNominations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('nominations');
  const [users, setUsers] = useState([]);
  const [heroes, setHeroes] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (activeTab === 'users' && users.length === 0) fetchUsers();
    if (activeTab === 'heroes' && heroes.length === 0) fetchHeroes();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, nomsRes] = await Promise.all([
        adminService.getDashboardStats(),
        nominationService.getAll({ status: 'pending' })
      ]);
      setStats(statsRes.data.data);
      setNominations(nomsRes.data.data.nominations || []);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await adminService.getAllUsers();
      setUsers(data.data.users || []);
    } catch (err) {
      toast.error('Failed to load users');
    }
  };

  const fetchHeroes = async () => {
    try {
      const { data } = await heroService.getAll({ limit: 100 });
      setHeroes(data.data.heroes || []);
    } catch (err) {
      toast.error('Failed to load heroes');
    }
  };

  const handleNomination = async (id, status) => {
    try {
      await nominationService.updateStatus(id, { status });
      toast.success(`Nomination ${status}!`);
      setNominations(prev => prev.filter(n => n._id !== id));
      if (status === 'approved') fetchHeroes(); // Refresh heroes list if approved
    } catch (err) {
      toast.error('Failed to update nomination');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await adminService.changeUserRole(userId, newRole);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u));
      toast.success('User role updated');
    } catch (err) {
      toast.error('Failed to update role');
    }
  };

  const handleToggleBan = async (userId) => {
    try {
      const { data } = await adminService.toggleBanUser(userId);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isActive: data.data.isActive } : u));
      toast.success(data.message);
    } catch (err) {
      toast.error('Failed to update user status');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="font-display text-4xl font-bold">Admin <span className="gradient-text">Dashboard</span></h1>
            <p className="text-gray-400 mt-2">Manage the Unsung Heroes community and content.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={fetchData} className="btn-secondary !py-2 text-sm">Refresh Stats</button>
          </div>
        </div>

        {/* Quick Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {[
              { label: 'Pending Nominations', value: stats.counts.nominations, color: 'text-amber-400' },
              { label: 'Total Users', value: stats.counts.users, color: 'text-blue-400' },
              { label: 'Approved Heroes', value: stats.counts.heroes, color: 'text-pink-400' },
              { label: 'Total Comments', value: stats.counts.comments, color: 'text-purple-400' },
            ].map((s, i) => (
              <div key={i} className="glass p-6 rounded-2xl text-center">
                <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-gray-400 uppercase tracking-wider mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b border-white/10 mb-8 overflow-x-auto">
          {['nominations', 'heroes', 'users'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-semibold capitalize transition ${activeTab === tab ? 'text-pink-400 border-b-2 border-pink-500' : 'text-gray-500 hover:text-gray-300'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Nominations Tab */}
        {activeTab === 'nominations' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold mb-4">Pending Nominations</h2>
            {nominations.length === 0 ? (
              <div className="glass p-12 text-center rounded-2xl text-gray-500">No pending nominations to review.</div>
            ) : (
              nominations.map((nom) => (
                <motion.div key={nom._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass p-6 rounded-2xl">
                  <div className="flex flex-col md:flex-row justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-bold">{nom.heroName}</h3>
                        <span className="badge bg-white/10 text-gray-400">{nom.field}</span>
                      </div>
                      <p className="text-sm text-gray-300 leading-relaxed italic">"{nom.whyUnsung}"</p>
                      <div className="flex gap-4 mt-4 text-xs text-gray-500">
                        <span>By: {nom.nominatedBy?.username}</span>
                        <span>Country: {nom.country}</span>
                        <span>Year: {nom.birthYear}</span>
                      </div>
                    </div>
                    <div className="flex md:flex-col gap-2">
                      <button onClick={() => handleNomination(nom._id, 'approved')} className="btn-primary !bg-green-600 !hover:bg-green-700 !py-2 text-xs">Approve</button>
                      <button onClick={() => handleNomination(nom._id, 'rejected')} className="btn-secondary !text-red-400 !border-red-500/20 !hover:bg-red-500/10 !py-2 text-xs">Reject</button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}

        {/* Heroes Tab */}
        {activeTab === 'heroes' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold mb-4">Manage Heroes</h2>
            <div className="glass rounded-2xl overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-white/5 text-xs uppercase text-gray-400">
                  <tr>
                    <th className="px-6 py-3">Hero</th>
                    <th className="px-6 py-3">Field</th>
                    <th className="px-6 py-3">Era</th>
                    <th className="px-6 py-3">Country</th>
                    <th className="px-6 py-3">Views/Votes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {heroes.map((hero) => (
                    <tr key={hero._id} className="hover:bg-white/5 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-pink-500/10 flex items-center justify-center text-xl overflow-hidden">
                            {hero.images?.portrait ? <img src={hero.images.portrait} alt="" className="w-full h-full object-cover" /> : '🌸'}
                          </div>
                          <div>
                            <div className="text-sm font-bold">{hero.name}</div>
                            <div className="text-xs text-gray-500">/{hero.slug}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">{hero.field}</td>
                      <td className="px-6 py-4 text-sm text-gray-300">{hero.era}</td>
                      <td className="px-6 py-4 text-sm text-gray-300">{hero.country}</td>
                      <td className="px-6 py-4 text-sm text-gray-400">{hero.viewCount} / {hero.voteCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold mb-4">Community Management</h2>
            <div className="glass rounded-2xl overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-white/5 text-xs uppercase text-gray-400">
                  <tr>
                    <th className="px-6 py-3">User</th>
                    <th className="px-6 py-3">Email</th>
                    <th className="px-6 py-3">Role</th>
                    <th className="px-6 py-3">Score</th>
                    <th className="px-6 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map((u) => (
                    <tr key={u._id} className={`hover:bg-white/5 transition ${!u.isActive ? 'opacity-50' : ''}`}>
                      <td className="px-6 py-4 font-bold text-sm">{u.username}</td>
                      <td className="px-6 py-4 text-sm text-gray-400">{u.email}</td>
                      <td className="px-6 py-4">
                        <select 
                          value={u.role} 
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="bg-dark-900 border border-white/10 rounded px-2 py-1 text-xs"
                        >
                          <option value="user">User</option>
                          <option value="moderator">Moderator</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-sm text-pink-400">{u.contributionScore}</td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => handleToggleBan(u._id)}
                          className={`text-xs px-3 py-1 rounded-full transition ${u.isActive ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'}`}
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

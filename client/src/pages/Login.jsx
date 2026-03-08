import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { loginUser, clearError } from '../store/slices/authSlice';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(s => s.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(loginUser(form));
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Welcome back!');
      navigate('/');
    } else {
      toast.error(result.payload || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="max-w-4xl w-full glass rounded-3xl overflow-hidden flex flex-col md:flex-row">
        {/* Left - Illustration */}
        <div className="md:w-1/2 p-8 md:p-12 bg-gradient-to-br from-pink-500/10 to-purple-500/10 flex flex-col justify-center">
          <span className="text-6xl mb-6">🌸</span>
          <h2 className="font-display text-3xl font-bold gradient-text">Welcome Back</h2>
          <p className="text-gray-400 mt-4 leading-relaxed">
            Continue your journey celebrating the remarkable women who shaped our world.
          </p>
          <div className="mt-8 space-y-3 text-sm text-gray-400">
            <div className="flex items-center gap-2"><span className="text-pink-400">✦</span> Explore the interactive timeline</div>
            <div className="flex items-center gap-2"><span className="text-pink-400">✦</span> React and vote on heroes</div>
            <div className="flex items-center gap-2"><span className="text-pink-400">✦</span> Nominate unsung women</div>
          </div>
        </div>

        {/* Right - Form */}
        <div className="md:w-1/2 p-8 md:p-12">
          <h3 className="font-display text-2xl font-bold mb-6">Sign In</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Email</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                className="input-field" placeholder="you@example.com" required />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Password</label>
              <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                className="input-field" placeholder="••••••••" required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p className="text-sm text-gray-400 mt-6 text-center">
            Don't have an account? <Link to="/register" className="text-pink-400 hover:text-pink-300 font-semibold">Join Us</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

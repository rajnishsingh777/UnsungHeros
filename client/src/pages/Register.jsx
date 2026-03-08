import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../store/slices/authSlice';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [strength, setStrength] = useState(0);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector(s => s.auth);

  const checkStrength = (pass) => {
    let s = 0;
    if (pass.length >= 8) s++;
    if (/[A-Z]/.test(pass)) s++;
    if (/[0-9]/.test(pass)) s++;
    if (/[^A-Za-z0-9]/.test(pass)) s++;
    setStrength(s);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
    if (form.password.length < 8) return toast.error('Password must be at least 8 characters');
    const result = await dispatch(registerUser({ username: form.username, email: form.email, password: form.password }));
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Welcome to Unsung Heroes!');
      navigate('/');
    } else {
      toast.error(result.payload || 'Registration failed');
    }
  };

  const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'];
  const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong'];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="max-w-4xl w-full glass rounded-3xl overflow-hidden flex flex-col md:flex-row">
        {/* Left */}
        <div className="md:w-1/2 p-8 md:p-12 bg-gradient-to-br from-purple-500/10 to-pink-500/10 flex flex-col justify-center">
          <span className="text-6xl mb-6">✨</span>
          <h2 className="font-display text-3xl font-bold gradient-text">Join the Movement</h2>
          <p className="text-gray-400 mt-4 leading-relaxed">
            Be part of a community celebrating the women history forgot. Your voice matters.
          </p>
        </div>

        {/* Right - Form */}
        <div className="md:w-1/2 p-8 md:p-12">
          <h3 className="font-display text-2xl font-bold mb-6">Create Account</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Username</label>
              <input type="text" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
                className="input-field" placeholder="heroexplorer" required minLength={3} maxLength={20} />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Email</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                className="input-field" placeholder="you@example.com" required />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Password</label>
              <input type="password" value={form.password}
                onChange={e => { setForm({ ...form, password: e.target.value }); checkStrength(e.target.value); }}
                className="input-field" placeholder="••••••••" required minLength={8} />
              {form.password && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[0, 1, 2, 3].map(i => (
                      <div key={i} className={`h-1 flex-1 rounded-full ${i < strength ? strengthColors[strength - 1] : 'bg-white/10'}`} />
                    ))}
                  </div>
                  <span className="text-xs text-gray-400 mt-1">{strength > 0 ? strengthLabels[strength - 1] : ''}</span>
                </div>
              )}
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Confirm Password</label>
              <input type="password" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                className="input-field" placeholder="••••••••" required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Creating account...' : 'Join Us 🌸'}
            </button>
          </form>
          <p className="text-sm text-gray-400 mt-6 text-center">
            Already have an account? <Link to="/login" className="text-pink-400 hover:text-pink-300 font-semibold">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

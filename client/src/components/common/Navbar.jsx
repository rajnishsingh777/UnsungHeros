import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { logoutUser } from '../../store/slices/authSlice';
import { HiMenu, HiX } from 'react-icons/hi';

const navLinks = [
  { name: 'Timeline', path: '/timeline' },
  { name: 'Explore', path: '/explore' },
  { name: 'Nominate', path: '/nominate' },
  { name: 'Vote', path: '/vote' },
  { name: 'Stats', path: '/stats' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <span className="text-2xl">🌸</span>
            <span className="font-display text-xl font-bold gradient-text group-hover:opacity-80 transition">
              Unsung Heroes
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-300"
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated && user?.role === 'admin' && (
              <Link to="/admin" className="px-4 py-2 text-sm text-pink-400 font-bold hover:bg-white/5 rounded-lg transition">
                Admin
              </Link>
            )}

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link to={`/profile/${user?.username}`} className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-xs font-bold">
                    {user?.username?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span>{user?.username}</span>
                </Link>
                <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-white transition">
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="text-sm text-gray-300 hover:text-white transition px-4 py-2">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary text-sm !px-4 !py-2">
                  Join Us
                </Link>
              </>
            )}
          </div>

          {/* Mobile Toggle */}
          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-white p-2">
            {isOpen ? <HiX size={24} /> : <HiMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-t border-white/10"
          >
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <Link key={link.path} to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="block px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition">
                  {link.name}
                </Link>
              ))}
              <div className="pt-3 border-t border-white/10">
                {isAuthenticated ? (
                  <button onClick={handleLogout} className="w-full text-left px-4 py-3 text-gray-400 hover:text-white">Logout</button>
                ) : (
                  <div className="flex gap-2">
                    <Link to="/login" onClick={() => setIsOpen(false)} className="flex-1 text-center py-3 text-gray-300 hover:text-white border border-white/10 rounded-lg">Sign In</Link>
                    <Link to="/register" onClick={() => setIsOpen(false)} className="flex-1 text-center py-3 btn-primary !rounded-lg">Join Us</Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

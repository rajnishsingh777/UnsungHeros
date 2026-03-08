import { Link } from 'react-router-dom';
import { FaGithub, FaTwitter, FaHeart } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-dark-950/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🌸</span>
              <span className="font-display text-lg font-bold gradient-text">Unsung Heroes</span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              Celebrating women who changed the world through an interactive, community-driven timeline.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h4 className="font-semibold text-white mb-4">Explore</h4>
            <div className="space-y-2">
              <Link to="/timeline" className="block text-sm text-gray-400 hover:text-pink-400 transition">Timeline</Link>
              <Link to="/explore" className="block text-sm text-gray-400 hover:text-pink-400 transition">World Map</Link>
              <Link to="/stats" className="block text-sm text-gray-400 hover:text-pink-400 transition">Statistics</Link>
              <Link to="/vote" className="block text-sm text-gray-400 hover:text-pink-400 transition">Vote</Link>
            </div>
          </div>

          {/* Community */}
          <div>
            <h4 className="font-semibold text-white mb-4">Community</h4>
            <div className="space-y-2">
              <Link to="/nominate" className="block text-sm text-gray-400 hover:text-pink-400 transition">Nominate a Hero</Link>
              <Link to="/register" className="block text-sm text-gray-400 hover:text-pink-400 transition">Join Us</Link>
              <Link to="/login" className="block text-sm text-gray-400 hover:text-pink-400 transition">Sign In</Link>
            </div>
          </div>

          {/* Connect */}
          <div>
            <h4 className="font-semibold text-white mb-4">Connect</h4>
            <div className="flex gap-3">
              <a href="#" className="w-10 h-10 rounded-full glass flex items-center justify-center text-gray-400 hover:text-pink-400 hover:border-pink-400/50 transition">
                <FaTwitter />
              </a>
              <a href="#" className="w-10 h-10 rounded-full glass flex items-center justify-center text-gray-400 hover:text-pink-400 hover:border-pink-400/50 transition">
                <FaGithub />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} Unsung Heroes. Built with <FaHeart className="inline text-pink-500 mx-1" /> for Women's Day.
          </p>
          <p className="text-xs text-gray-600">
            MERN Stack • React • Express • MongoDB • Node.js
          </p>
        </div>
      </div>
    </footer>
  );
}

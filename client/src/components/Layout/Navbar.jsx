import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';
import useThemeStore from '../../store/useThemeStore';
import Avatar from '../UI/Avatar';

function Navbar({ showDocTitle = false, docTitle = '' }) {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-transparent backdrop-blur-sm dark:bg-gray-900 border-b border-gray-600 dark:border-gray-700 px-4 md:px-6 py-6 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        {/* Left — Logo */}
        <Link
          to="/dashboard"
          className="flex items-center gap-2 hover:opacity-80 transition"
        >
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
            <span className="text-white font-bold text-sm">CD</span>
          </div>
          {!showDocTitle && (
            <span className="text-lg font-bold text-white dark:text-white hidden sm:block">
              CollabDocs
            </span>
          )}
        </Link>

        {/* Center — Document title (in editor) */}
        {showDocTitle && (
          <div className="flex-1 mx-4 text-center">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
              {docTitle || 'Untitled Document'}
            </span>
          </div>
        )}

        {/* Right */}
        <div className="hidden md:flex items-center gap-3">

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          {/* User info */}
          <div className="flex items-center gap-2">
            <Avatar name={user?.name || ''} size="sm" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {user?.name}
            </span>
          </div>

          <div className="w-px h-6 bg-gray-200 dark:bg-gray-700" />

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 dark:text-gray-400 hover:text-red-500 transition px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            Logout
          </button>
        </div>

        {/* Mobile */}
        <div className="md:hidden flex items-center gap-2">
          <button onClick={toggleTheme} className="p-2">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <div className="w-5 h-0.5 bg-gray-600 dark:bg-gray-300 mb-1" />
            <div className="w-5 h-0.5 bg-gray-600 dark:bg-gray-300 mb-1" />
            <div className="w-5 h-0.5 bg-gray-600 dark:bg-gray-300" />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 dark:border-gray-700 mt-3 pt-3 pb-2 px-4">
          <div className="flex items-center gap-3 mb-3">
            <Avatar name={user?.name || ''} size="sm" />
            <div>
              <p className="text-sm font-semibold text-gray-800 dark:text-white">
                {user?.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {user?.email}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full text-left text-sm text-red-500 py-2 px-3 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
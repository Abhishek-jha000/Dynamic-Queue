import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiX, FiUser, FiLogOut, FiSettings } from 'react-icons/fi';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  if (!isAuthenticated) {
    return (
      <nav className="bg-white shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">Q</span>
              </div>
              <span className="text-xl font-bold text-gray-800">Queue System</span>
            </Link>
            
            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="text-gray-600 hover:text-primary-600 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn-primary"
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="bg-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">Q</span>
            </div>
            <span className="text-xl font-bold text-gray-800">Queue System</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              to="/"
              className={`transition-colors ${
                isActive('/') ? 'text-primary-600 font-medium' : 'text-gray-600 hover:text-primary-600'
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/queue-status"
              className={`transition-colors ${
                isActive('/queue-status') ? 'text-primary-600 font-medium' : 'text-gray-600 hover:text-primary-600'
              }`}
            >
              My Queue
            </Link>
            
            {user.role === 'admin' && (
              <>
                <Link
                  to="/admin"
                  className={`transition-colors ${
                    isActive('/admin') ? 'text-primary-600 font-medium' : 'text-gray-600 hover:text-primary-600'
                  }`}
                >
                  Admin Dashboard
                </Link>
                <Link
                  to="/admin/counters"
                  className={`transition-colors ${
                    isActive('/admin/counters') ? 'text-primary-600 font-medium' : 'text-gray-600 hover:text-primary-600'
                  }`}
                >
                  Counters
                </Link>
                <Link
                  to="/admin/queue"
                  className={`transition-colors ${
                    isActive('/admin/queue') ? 'text-primary-600 font-medium' : 'text-gray-600 hover:text-primary-600'
                  }`}
                >
                  Queue Management
                </Link>
              </>
            )}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <FiUser className="text-gray-600" />
              <span className="text-gray-700">{user.name}</span>
              {user.role === 'admin' && (
                <span className="bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full">
                  Admin
                </span>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1 text-gray-600 hover:text-red-600 transition-colors"
            >
              <FiLogOut />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          >
            {isMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gray-50 rounded-lg mt-2">
              <Link
                to="/"
                className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  isActive('/') ? 'text-primary-600 bg-primary-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                to="/queue-status"
                className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  isActive('/queue-status') ? 'text-primary-600 bg-primary-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                My Queue
              </Link>
              
              {user.role === 'admin' && (
                <>
                  <Link
                    to="/admin"
                    className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                      isActive('/admin') ? 'text-primary-600 bg-primary-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Admin Dashboard
                  </Link>
                  <Link
                    to="/admin/counters"
                    className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                      isActive('/admin/counters') ? 'text-primary-600 bg-primary-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Counters
                  </Link>
                  <Link
                    to="/admin/queue"
                    className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                      isActive('/admin/queue') ? 'text-primary-600 bg-primary-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Queue Management
                  </Link>
                </>
              )}
              
              <div className="border-t border-gray-200 pt-2 mt-2">
                <div className="flex items-center px-3 py-2">
                  <FiUser className="text-gray-600 mr-2" />
                  <span className="text-gray-700">{user.name}</span>
                  {user.role === 'admin' && (
                    <span className="bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full ml-2">
                      Admin
                    </span>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center w-full px-3 py-2 text-gray-600 hover:text-red-600 hover:bg-gray-100 rounded-md transition-colors"
                >
                  <FiLogOut className="mr-2" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

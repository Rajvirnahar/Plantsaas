import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { Leaf, LogOut, PlusCircle } from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-green-50">
      <nav className="bg-green-700 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold">
            <Leaf />
            <span>LeafLog</span>
          </Link>
          <div className="flex items-center gap-6">
            <Link to="/plants/add" className="flex items-center gap-1 hover:text-green-200">
              <PlusCircle size={20} />
              <span>Add Plant</span>
            </Link>
            <div className="flex items-center gap-4 border-l border-green-600 pl-6">
              <span className="hidden sm:inline">{user?.email}</span>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-1 bg-green-800 px-3 py-1 rounded hover:bg-green-900 transition"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;

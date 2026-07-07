import { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, LayoutDashboard, List, PlusSquare, FileDown, Calendar, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export function AdminLayout() {
  const { user, isAdmin, loading, logout } = useAuth();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-blue-900">Cargando...</div>;
  }

  if (!user || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Inventario General', path: '/admin/inventario', icon: List },
    { name: 'Nuevo Elemento', path: '/admin/nuevo', icon: PlusSquare },
    { name: 'Calendario y Reservas', path: '/admin/calendario', icon: Calendar },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-institutional flex flex-col text-white border-r-4 border-gold transform transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img src="/banner.png" alt="Colegio Musical Británico" className="max-w-full h-auto rounded-lg object-contain w-48 bg-white" />
          </div>
          <button 
            className="lg:hidden text-white/70 hover:text-white"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <nav className="flex-1 py-4 overflow-y-auto">
          <div className="px-6 mb-2 text-[10px] uppercase tracking-widest text-blue-300 font-bold">
            Administración
          </div>
          
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center px-6 py-3 sidebar-item ${isActive ? 'active' : ''}`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {item.name}
              </Link>
            );
          })}
        </nav>
        
        <div className="p-6 border-t border-white/10 text-xs text-blue-200 shrink-0">
          <p className="truncate">Admin: {user.displayName || user.email}</p>
          <button onClick={logout} className="flex items-center mt-2 text-white hover:text-blue-200 transition">
            <LogOut className="w-4 h-4 mr-2" />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center justify-between px-4 sm:px-8 shrink-0 shadow-sm z-10">
          <div className="flex items-center space-x-4">
            <button 
              className="lg:hidden p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800 truncate hidden sm:block">Panel Administrativo</h2>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center font-bold text-blue-900 text-xs uppercase shrink-0">
                {user.email ? user.email.substring(0, 2) : 'AD'}
              </div>
              <span className="text-sm font-medium text-gray-700 hidden sm:block truncate max-w-[150px]">
                {user.displayName || user.email}
              </span>
            </div>
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-[#F8FAFC]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

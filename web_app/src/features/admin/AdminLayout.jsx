import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Users, Compass, MessageSquare, LayoutDashboard, LogOut, ChevronRight, BookOpen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const menuItems = [
    { label: 'Overview', icon: LayoutDashboard, path: '/admin' },
    { label: 'Yantras', icon: Compass, path: '/admin/yantras' },
    { label: 'Community', icon: MessageSquare, path: '/admin/community' },
    { label: 'Users', icon: Users, path: '/admin/users' },
    { label: 'Glossary', icon: BookOpen, path: '/admin/glossary' },
    { label: 'Library', icon: BookOpen, path: '/admin/library' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex font-sans">
      <aside className="w-64 bg-[#1e293b] border-r border-white/10 flex flex-col fixed h-full z-20">
        <div className="p-6 border-b border-white/10">
          <h1 className="text-xl font-serif font-bold text-[#D4A574] tracking-wider">
            ANANTARA <span className="text-white/50 text-xs block font-sans tracking-normal mt-1">Admin Console</span>
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                isActive(item.path) 
                  ? 'bg-[#D4A574] text-[#0f172a] font-bold shadow-lg' 
                  : 'text-white/60 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
              {isActive(item.path) && <ChevronRight size={16} className="ml-auto" />}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors">
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};
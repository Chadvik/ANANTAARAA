import React, { useState, useEffect } from 'react';
import { Users, Compass, MessageSquare, BookOpen, TrendingUp, Activity, ArrowUpRight, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SpotlightCard } from '../../components/ui/Shared';
import { useNavigate } from 'react-router-dom';

export const AdminHome = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    users: 0,
    yantras: 0,
    posts: 0,
    terms: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch counts from all major endpoints
        // using limit=1 to minimize data transfer since we only need the totals/counts
        const [usersRes, yantrasRes, postsRes, glossaryRes] = await Promise.all([
          fetch('/api/v1/users?limit=1', { headers: { 'Authorization': `Bearer ${user?.token}` } }),
          fetch('/api/v1/yantras?limit=1'), // Public endpoint
          fetch('/api/v1/posts?limit=1', { headers: { 'Authorization': `Bearer ${user?.token}` } }),
          fetch('/api/v1/glossary?limit=1') // Public endpoint
        ]);

        const usersData = await usersRes.json();
        const yantrasData = await yantrasRes.json();
        const postsData = await postsRes.json();
        const glossaryData = await glossaryRes.json();

        setStats({
          users: usersData.data?.total || 0,
          yantras: yantrasData.data?.yantras?.length || 0,
          posts: postsData.data?.total || 0,
          terms: glossaryData.data?.length || 0 
        });
      } catch (e) {
        console.error("Dashboard stats error", e);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  const StatCard = ({ title, value, icon: Icon, color, path }) => (
    <div 
      onClick={() => navigate(path)}
      className="bg-[#1e293b] border border-white/5 rounded-2xl p-6 cursor-pointer hover:border-white/20 transition-all hover:bg-[#1e293b]/80 group relative overflow-hidden"
    >
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500`}>
        <Icon size={80} color={color} />
      </div>
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-xl bg-white/5`} style={{ color: color }}>
            <Icon size={24} />
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-green-400 bg-green-400/10 px-2 py-1 rounded-full">
            <TrendingUp size={12} /> Live
          </div>
        </div>
        
        <h3 className="text-3xl font-bold text-white mb-1 font-mono">
          {loading ? <Loader2 className="animate-spin" size={24}/> : value}
        </h3>
        <p className="text-white/40 text-sm font-medium uppercase tracking-wider">{title}</p>
        <p className="text-white/20 text-xs mt-4 group-hover:text-white/40 transition-colors flex items-center gap-1">
          View Details <ArrowUpRight size={12} />
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-serif font-bold text-white">Dashboard Overview</h2>
          <p className="text-white/50 mt-2">Welcome back, Administrator. System status is nominal.</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[#D4A574] uppercase tracking-widest font-bold mb-1">Current Session</p>
          <p className="text-white font-mono">{new Date().toLocaleString()}</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Users" 
          value={stats.users} 
          icon={Users} 
          color="#3B82F6" 
          path="/admin/users"
        />
        <StatCard 
          title="Scientific Instruments" 
          value={stats.yantras} 
          icon={Compass} 
          color="#D4A574" 
          path="/admin/yantras"
        />
        <StatCard 
          title="Community Posts" 
          value={stats.posts} 
          icon={MessageSquare} 
          color="#10B981" 
          path="/admin/community"
        />
        <StatCard 
          title="Glossary Terms" 
          value={stats.terms} 
          icon={BookOpen} 
          color="#A855F7" 
          path="/admin/glossary"
        />
      </div>

      {/* Recent Activity / System Health Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <SpotlightCard className="p-8 h-full bg-[#1e293b]/50 border-white/5">
          <div className="flex items-center gap-3 mb-6">
            <Activity className="text-[#D4A574]" size={24} />
            <h3 className="text-xl font-bold text-white">System Health</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-black/20 rounded-xl border border-white/5">
              <span className="text-white/70 text-sm">API Status</span>
              <span className="text-green-400 text-xs font-bold bg-green-400/10 px-3 py-1 rounded-full border border-green-400/20">OPERATIONAL</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-black/20 rounded-xl border border-white/5">
              <span className="text-white/70 text-sm">Database Connection</span>
              <span className="text-green-400 text-xs font-bold bg-green-400/10 px-3 py-1 rounded-full border border-green-400/20">CONNECTED</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-black/20 rounded-xl border border-white/5">
              <span className="text-white/70 text-sm">Storage (AWS S3)</span>
              <span className="text-blue-400 text-xs font-bold bg-blue-400/10 px-3 py-1 rounded-full border border-blue-400/20">HEALTHY</span>
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-8 h-full bg-[#1e293b]/50 border-white/5">
          <div className="flex items-center gap-3 mb-6">
            <BookOpen className="text-purple-400" size={24} />
            <h3 className="text-xl font-bold text-white">Quick Actions</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <button onClick={() => navigate('/admin/yantras')} className="p-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-left transition-all hover:scale-105">
              <Compass size={20} className="text-[#D4A574] mb-2" />
              <div className="text-sm font-bold text-white">Add Instrument</div>
              <div className="text-xs text-white/40 mt-1">Create new 3D artifact</div>
            </button>
            <button onClick={() => navigate('/admin/glossary')} className="p-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-left transition-all hover:scale-105">
              <BookOpen size={20} className="text-purple-400 mb-2" />
              <div className="text-sm font-bold text-white">Add Term</div>
              <div className="text-xs text-white/40 mt-1">Update dictionary</div>
            </button>
            <button onClick={() => navigate('/admin/users')} className="p-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-left transition-all hover:scale-105">
              <Users size={20} className="text-blue-400 mb-2" />
              <div className="text-sm font-bold text-white">Manage Users</div>
              <div className="text-xs text-white/40 mt-1">Review accounts</div>
            </button>
            <button onClick={() => navigate('/admin/community')} className="p-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-left transition-all hover:scale-105">
              <MessageSquare size={20} className="text-green-400 mb-2" />
              <div className="text-sm font-bold text-white">Moderation</div>
              <div className="text-xs text-white/40 mt-1">Check flagged posts</div>
            </button>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
};
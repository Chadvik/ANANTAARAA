import React, { useState, useEffect } from "react";
import { Search, FileText, Link as LinkIcon, Download, Eye, Loader2, BookOpen, ExternalLink, LibraryBig } from "lucide-react";
import { Header } from "../components/layout/Header";
import { SpotlightCard } from "../components/ui/Shared";

// Helper to construct full URL
const getFileUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const baseUrl = 'http://localhost:7000';
  return `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
};

// Helper for dynamic gradients based on category
const getGradient = (category) => {
  switch (category) {
    case 'Scientific': return "from-cyan-500/20 via-blue-600/5 to-[#1e293b]";
    case 'Heritage': return "from-orange-500/20 via-red-600/5 to-[#1e293b]";
    default: return "from-purple-500/20 via-indigo-600/5 to-[#1e293b]";
  }
};

export const LibraryPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All'); // All, Scientific, Heritage
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchLibrary();
  }, []);

  const fetchLibrary = async () => {
    try {
      const res = await fetch(`${ 'http://localhost:7000'}/api/v1/library`);
      const data = await res.json();
      if (data.success) {
        setItems(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch library", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = items.filter(item => {
    const matchesCategory = filter === 'All' || item.category === filter;
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpen = (item) => {
    const url = getFileUrl(item.url);
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen text-white pb-20 relative z-10">
      <Header 
        title="Knowledge Library" 
        subtitle="Research Papers & Resources" 
      />
      
      <div className="p-6 md:p-12 max-w-[1600px] mx-auto space-y-8 animate-fade-in">
        
        {/* --- CONTROLS SECTION --- */}
        <div className="flex flex-col md:flex-row gap-6 justify-between items-center bg-[#1e293b]/60 p-2 pl-6 pr-2 rounded-2xl border border-white/10 backdrop-blur-xl shadow-xl">
           
           <div className="flex items-center gap-4 w-full md:w-auto">
             <LibraryBig size={24} className="text-[#D4A574]" />
             <div className="h-8 w-[1px] bg-white/10 hidden md:block"></div>
             {/* Tabs */}
             <div className="flex bg-[#0f172a] p-1 rounded-xl overflow-x-auto w-full md:w-auto scrollbar-hide">
                {['All', 'Scientific', 'Heritage'].map(tab => (
                    <button
                      key={tab}
                      onClick={() => setFilter(tab)}
                      className={`px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                          filter === tab 
                            ? 'bg-[#D4A574] text-[#0f172a] shadow-lg scale-105' 
                            : 'text-white/50 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {tab}
                    </button>
                ))}
             </div>
           </div>
           
           {/* Search */}
           <div className="relative w-full md:w-80 group">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-[#D4A574] transition-colors" />
              <input 
                type="text" 
                placeholder="Search articles, PDFs..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#0f172a] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-white/30 focus:border-[#D4A574]/50 outline-none transition-all"
              />
           </div>
        </div>

        {/* --- RESOURCES GRID --- */}
        {loading ? (
            <div className="flex flex-col items-center justify-center py-32 opacity-50">
                <Loader2 className="animate-spin text-[#D4A574] mb-4" size={40} />
                <p className="text-sm font-mono tracking-widest uppercase">Loading Resources...</p>
            </div>
        ) : filteredItems.length === 0 ? (
            <div className="text-center py-32 bg-[#1e293b]/30 rounded-3xl border border-white/5 border-dashed">
                <BookOpen size={48} className="mx-auto text-white/10 mb-4" />
                <p className="text-white/40 font-medium">No resources found matching your search.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredItems.map((item) => (
                    <SpotlightCard key={item._id} className="p-0 bg-[#1e293b]/80 border-white/10 overflow-hidden group h-full flex flex-col hover:border-[#D4A574]/30 transition-all duration-500">
                        
                        {/* 1. Visual Header (Fills empty space) */}
                        <div className={`h-24 w-full bg-gradient-to-br ${getGradient(item.category)} relative overflow-hidden`}>
                             {/* Pattern Overlay */}
                             <div className="absolute inset-0 opacity-20" 
                                  style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '16px 16px' }}>
                             </div>
                             
                             {/* Category Badge */}
                             <div className="absolute top-3 right-3">
                                <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-md border backdrop-blur-md ${
                                    item.category === 'Scientific' 
                                        ? 'bg-cyan-500/10 text-cyan-200 border-cyan-500/20' 
                                        : item.category === 'Heritage'
                                            ? 'bg-orange-500/10 text-orange-200 border-orange-500/20'
                                            : 'bg-white/10 text-white/60 border-white/10'
                                }`}>
                                    {item.category}
                                </span>
                             </div>
                        </div>

                        {/* 2. Card Content */}
                        <div className="px-6 pb-6 pt-0 flex-1 relative">
                            {/* Floating Icon Container */}
                            <div className={`-mt-6 mb-4 w-12 h-12 rounded-xl flex items-center justify-center shadow-lg border border-white/10 backdrop-blur-xl ${
                                item.type === 'pdf' 
                                    ? 'bg-[#1e293b] text-red-400 shadow-red-900/20' 
                                    : 'bg-[#1e293b] text-blue-400 shadow-blue-900/20'
                            }`}>
                                {item.type === 'pdf' ? <FileText size={22} /> : <LinkIcon size={22} />}
                            </div>

                            {/* Title with min-height for alignment */}
                            <h3 className="text-lg font-bold text-white mb-2 leading-snug group-hover:text-[#D4A574] transition-colors line-clamp-2 min-h-[3.5rem]" title={item.title}>
                                {item.title}
                            </h3>
                            
                            {/* Description with default text to prevent empty space */}
                            <p className="text-white/50 text-xs leading-relaxed line-clamp-3 min-h-[3rem]">
                                {item.description || "Explore this resource to learn more about ancient and modern astronomy concepts. Detailed insights and data included."}
                            </p>
                        </div>
                        
                        {/* 3. Footer Actions */}
                        <div className="p-4 bg-black/20 border-t border-white/5 flex gap-3 mt-auto">
                            <button 
                                onClick={() => handleOpen(item)}
                                className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 hover:text-white text-white/70 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border border-white/5 group/btn"
                            >
                                {item.type === 'pdf' ? (
                                    <><Eye size={14} className="group-hover/btn:scale-110 transition-transform"/> Preview</>
                                ) : (
                                    <><ExternalLink size={14} className="group-hover/btn:scale-110 transition-transform"/> Visit Link</>
                                )}
                            </button>
                            
                            {item.type === 'pdf' && (
                                <a 
                                    href={getFileUrl(item.url)} 
                                    download 
                                    className="flex items-center justify-center w-10 bg-[#D4A574]/10 hover:bg-[#D4A574] text-[#D4A574] hover:text-[#0f172a] rounded-lg transition-all border border-[#D4A574]/20"
                                    title="Download PDF"
                                >
                                    <Download size={16} />
                                </a>
                            )}
                        </div>
                    </SpotlightCard>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};
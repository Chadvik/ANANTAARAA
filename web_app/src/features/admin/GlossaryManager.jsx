import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Edit2, Save, X, Loader2, Tag, FileText, Image as ImageIcon, Video } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const GlossaryManager = () => {
  const { user } = useAuth();
  const [terms, setTerms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    term: '',
    meaning: '',
    description: '',
    pictureUrl: '',
    videoUrl: '',
    tags: ''
  });

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchTerms();
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  const fetchTerms = async () => {
    try {
      setIsLoading(true);
      const query = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : '';
      const res = await fetch(`/api/v1/glossary${query}`, {
        headers: { 'Authorization': `Bearer ${user?.token}` }
      });
      const responseData = await res.json();
      
      if (responseData.data && Array.isArray(responseData.data)) {
        setTerms(responseData.data);
      } else {
        setTerms([]);
      }
    } catch (err) {
      console.error(err);
      setTerms([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (term) => {
    setEditingId(term._id || term.id);
    setFormData({
      term: term.term || '',
      meaning: term.meaning || '',
      description: term.description || '',
      pictureUrl: term.pictureUrl || '',
      videoUrl: term.videoUrl || '',
      tags: Array.isArray(term.tags) ? term.tags.join(', ') : (term.tags || '')
    });
    setShowModal(true);
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This cannot be undone.`)) return;
    
    try {
      const res = await fetch(`/api/v1/glossary/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user?.token}` }
      });
      
      if (res.ok) {
        setTerms(terms.filter(t => (t._id || t.id) !== id));
      } else {
        alert("Failed to delete term");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const payload = {
      ...formData,
      tags: formData.tags.split(',').map(t => t.trim()).filter(t => t !== '')
    };

    try {
      const url = editingId ? `/api/v1/glossary/${editingId}` : '/api/v1/glossary';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`
        },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setShowModal(false);
        fetchTerms();
        resetForm();
      } else {
        alert(data.message || "Operation failed");
      }
    } catch (err) {
      console.error(err);
      alert("Network error");
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ term: '', meaning: '', description: '', pictureUrl: '', videoUrl: '', tags: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-serif font-bold text-white">Glossary Management</h2>
          <p className="text-white/50 text-sm mt-1">Add, edit, and manage scientific terms</p>
        </div>
        <button 
          onClick={() => { resetForm(); setShowModal(true); }}
          className="bg-[#D4A574] text-[#0f172a] px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 hover:bg-white transition-colors"
        >
          <Plus size={18} /> Add New Term
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
        <input 
          type="text" 
          placeholder="Search by term or meaning..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#1e293b] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:border-[#D4A574] outline-none transition-all placeholder-white/20"
        />
      </div>

      <div className="bg-[#1e293b] rounded-xl border border-white/5 overflow-hidden shadow-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-black/20 text-[#D4A574] text-xs uppercase tracking-wider">
              <th className="p-4 w-1/4">Term</th>
              <th className="p-4 w-1/2">Meaning</th>
              <th className="p-4 w-1/4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {isLoading ? (
              <tr><td colSpan="3" className="p-12 text-center text-white/50"><Loader2 className="animate-spin mx-auto"/></td></tr>
            ) : terms.length === 0 ? (
              <tr><td colSpan="3" className="p-8 text-center text-white/50">No terms found.</td></tr>
            ) : (
              terms.map((t) => (
                <tr key={t._id || t.id} className="hover:bg-white/5 transition-colors group">
                  <td className="p-4 align-top">
                    <div className="font-bold text-white text-lg">{t.term}</div>
                    {t.tags && t.tags.length > 0 && (
                      <div className="flex gap-1 flex-wrap mt-2">
                        {t.tags.map((tag, i) => (
                          <span key={i} className="bg-[#D4A574]/10 text-[#D4A574] px-2 py-0.5 rounded text-[10px] uppercase font-bold border border-[#D4A574]/20">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="p-4 align-top text-white/70 text-sm line-clamp-2">{t.meaning}</td>
                  <td className="p-4 align-top text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(t)} className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500 hover:text-white transition-all" title="Edit">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(t._id || t.id, t.term)} className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-all" title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-[#1e293b] w-full max-w-lg rounded-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#0f172a]">
              <h3 className="text-xl font-bold text-white">{editingId ? 'Edit Term' : 'Add New Term'}</h3>
              <button onClick={() => setShowModal(false)}><X className="text-white/50 hover:text-white" /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto custom-scrollbar">
              <div className="space-y-4">
                <div>
                  <label className="text-xs uppercase text-[#D4A574] font-bold block mb-1">Term Name</label>
                  <input required className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-[#D4A574] outline-none"
                    value={formData.term} onChange={e => setFormData({...formData, term: e.target.value})} placeholder="e.g. Nadivalaya" />
                </div>
                
                <div>
                  <label className="text-xs uppercase text-[#D4A574] font-bold block mb-1">Short Meaning</label>
                  <input required className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-[#D4A574] outline-none"
                    value={formData.meaning} onChange={e => setFormData({...formData, meaning: e.target.value})} placeholder="A brief definition..." />
                </div>

                <div>
                  <label className="text-xs uppercase text-[#D4A574] font-bold block mb-1 flex items-center gap-2">
                    <FileText size={14} /> Full Description
                  </label>
                  <textarea className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-[#D4A574] outline-none resize-none h-32" 
                    value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Detailed explanation, historical context..." />
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div>
                    {/* Fixed: Used ImageIcon instead of Image */}
                    <label className="text-xs uppercase text-[#D4A574] font-bold block mb-1 flex items-center gap-2">
                       <ImageIcon size={14} /> Image URL
                    </label>
                    <input className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-[#D4A574] outline-none"
                      value={formData.pictureUrl} onChange={e => setFormData({...formData, pictureUrl: e.target.value})} placeholder="https://..." />
                  </div>
                  <div>
                    <label className="text-xs uppercase text-[#D4A574] font-bold block mb-1 flex items-center gap-2">
                       <Video size={14} /> Video URL
                    </label>
                    <input className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-[#D4A574] outline-none"
                      value={formData.videoUrl} onChange={e => setFormData({...formData, videoUrl: e.target.value})} placeholder="https://..." />
                  </div>
                </div>

                <div>
                  <label className="text-xs uppercase text-[#D4A574] font-bold block mb-1 flex items-center gap-2">
                     <Tag size={14} /> Tags
                  </label>
                  <input className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-[#D4A574] outline-none"
                    value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} placeholder="Comma separated (e.g. astronomy, time, instrument)" />
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
                 <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 rounded-xl text-white/60 hover:bg-white/10 transition-colors">Cancel</button>
                 <button type="submit" className="px-8 py-2 bg-[#D4A574] text-[#0f172a] font-bold rounded-xl hover:bg-white transition-colors flex items-center gap-2">
                    <Save size={18} /> {editingId ? 'Update' : 'Save'}
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
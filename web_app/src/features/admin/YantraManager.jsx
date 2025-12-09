import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Eye, Save, X, Loader2, Edit2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const YantraManager = () => {
  const { user } = useAuth();
  const [yantras, setYantras] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    subtitle: '',
    img_url: '',
    full_description: '',
    tags: '',
    mode: 'both',
    details: { theory: '', formula: '', materials: '', accuracy: '' }
  });

  useEffect(() => {
    fetchYantras();
  }, []);

  const fetchYantras = async () => {
    try {
      const res = await fetch('/api/v1/yantras'); // Public endpoint
      const data = await res.json();
      if (data.success && data.data.yantras) {
        setYantras(data.data.yantras);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (yantra) => {
    setEditingId(yantra.id || yantra._id);
    setFormData({
      name: yantra.name || '',
      subtitle: yantra.subtitle || '',
      img_url: yantra.img_url || yantra.imgUrl || '',
      full_description: yantra.full_description || yantra.fullDescription || '',
      tags: Array.isArray(yantra.tags) ? yantra.tags.join(', ') : (yantra.tags || ''),
      mode: yantra.mode || 'both',
      details: {
        theory: yantra.details?.theory || '',
        formula: yantra.details?.formula || '',
        materials: yantra.details?.materials || '',
        accuracy: yantra.details?.accuracy || ''
      }
    });
    setShowModal(true);
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete instrument "${name}"?`)) return;
    try {
      const res = await fetch(`/api/v1/yantras/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user?.token}` }
      });
      if (res.ok) {
        setYantras(yantras.filter(y => (y.id || y._id) !== id));
      } else {
        alert("Failed to delete yantra");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const payload = {
      ...formData,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
      image_gallery: [formData.img_url]
    };

    try {
      const url = editingId ? `/api/v1/yantras/${editingId}` : '/api/v1/yantras';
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
        fetchYantras();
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
    setFormData({ name: '', subtitle: '', img_url: '', full_description: '', tags: '', mode: 'both', details: { theory: '', formula: '', materials: '', accuracy: '' } });
  };

  const handleDetailChange = (key, value) => {
    setFormData(prev => ({ ...prev, details: { ...prev.details, [key]: value } }));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-serif font-bold text-white">Yantra Management</h2>
          <p className="text-white/50 text-sm mt-1">Manage scientific instruments</p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="bg-[#D4A574] text-[#0f172a] px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 hover:bg-white transition-colors">
          <Plus size={18} /> Add New Instrument
        </button>
      </div>

      <div className="bg-[#1e293b] rounded-xl border border-white/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-black/20 text-[#D4A574] text-xs uppercase tracking-wider">
              <th className="p-4">Instrument Name</th>
              <th className="p-4">Subtitle</th>
              <th className="p-4">Tags</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {isLoading ? (
              <tr><td colSpan="4" className="p-8 text-center text-white/50"><Loader2 className="animate-spin mx-auto"/></td></tr>
            ) : yantras.map((y) => (
              <tr key={y.id || y._id} className="hover:bg-white/5 transition-colors group">
                <td className="p-4 font-medium text-white">{y.name}</td>
                <td className="p-4 text-white/70">{y.subtitle}</td>
                <td className="p-4">
                  <div className="flex gap-2 flex-wrap">
                    {y.tags?.map((t, i) => (
                      <span key={i} className="px-2 py-1 bg-white/10 rounded text-xs text-white/70">{t}</span>
                    ))}
                  </div>
                </td>
                <td className="p-4 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEdit(y)} className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500 hover:text-white"><Edit2 size={18} /></button>
                    <button onClick={() => handleDelete(y.id || y._id, y.name)} className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white"><Trash2 size={18} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#1e293b] w-full max-w-2xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#0f172a]">
              <h3 className="text-xl font-bold text-white">{editingId ? 'Edit Instrument' : 'Add New Instrument'}</h3>
              <button onClick={() => setShowModal(false)}><X className="text-white/50 hover:text-white" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
              {/* Form fields same as before... */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs uppercase text-[#D4A574] font-bold">Name</label>
                  <input required className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-[#D4A574] outline-none" 
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Samrat Yantra" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase text-[#D4A574] font-bold">Subtitle</label>
                  <input required className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-[#D4A574] outline-none" 
                    value={formData.subtitle} onChange={e => setFormData({...formData, subtitle: e.target.value})} placeholder="Short description" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase text-[#D4A574] font-bold">Image URL</label>
                <input required className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-[#D4A574] outline-none" 
                  value={formData.img_url} onChange={e => setFormData({...formData, img_url: e.target.value})} placeholder="https://..." />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase text-[#D4A574] font-bold">Full Description</label>
                <textarea required rows="4" className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-[#D4A574] outline-none resize-none" 
                  value={formData.full_description} onChange={e => setFormData({...formData, full_description: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs uppercase text-[#D4A574] font-bold">Tags (Comma separated)</label>
                  <input className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-[#D4A574] outline-none" 
                    value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} placeholder="astronomy, time, sun" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase text-[#D4A574] font-bold">Availability Mode</label>
                  <select className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-[#D4A574] outline-none"
                    value={formData.mode} onChange={e => setFormData({...formData, mode: e.target.value})}>
                    <option value="both">Both</option>
                    <option value="heritage">Heritage Only</option>
                    <option value="scientist">Scientist Only</option>
                  </select>
                </div>
              </div>
              <div className="p-4 bg-black/20 rounded-xl border border-white/5 space-y-4">
                <h4 className="text-sm font-bold text-white mb-2">Scientific Details</h4>
                <div className="space-y-2">
                  <input required className="w-full bg-[#1e293b] border border-white/10 rounded p-2 text-sm text-white" 
                    placeholder="Theory (Required)" value={formData.details.theory} onChange={e => handleDetailChange('theory', e.target.value)} />
                  <input className="w-full bg-[#1e293b] border border-white/10 rounded p-2 text-sm text-white" 
                    placeholder="Mathematical Formula" value={formData.details.formula} onChange={e => handleDetailChange('formula', e.target.value)} />
                  <div className="grid grid-cols-2 gap-2">
                    <input className="w-full bg-[#1e293b] border border-white/10 rounded p-2 text-sm text-white" 
                      placeholder="Materials Used" value={formData.details.materials} onChange={e => handleDetailChange('materials', e.target.value)} />
                    <input className="w-full bg-[#1e293b] border border-white/10 rounded p-2 text-sm text-white" 
                      placeholder="Accuracy (e.g. ±2 sec)" value={formData.details.accuracy} onChange={e => handleDetailChange('accuracy', e.target.value)} />
                  </div>
                </div>
              </div>
              <button disabled={isLoading} className="w-full bg-[#D4A574] text-[#0f172a] font-bold p-4 rounded-xl hover:bg-white transition-colors flex justify-center items-center gap-2">
                {isLoading ? <Loader2 className="animate-spin"/> : <Save size={20} />} 
                {editingId ? 'Update Instrument' : 'Create Instrument'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { Trash2, Plus, FileText, Link as LinkIcon, Loader2, X, UploadCloud, CheckCircle, Edit2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const getBaseUrl = () => "http://localhost:7000";

export const LibraryManager = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // Form State
  const [newItem, setNewItem] = useState({
    title: '',
    type: 'pdf', 
    url: '', 
    description: '',
    category: 'General',
    file: null
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await fetch(`${getBaseUrl()}/api/v1/library`);
      const data = await res.json();
      if (data.success) setItems(data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setNewItem({ ...newItem, file: e.target.files[0] });
    }
  };

  // Open modal in Edit mode
  const handleEdit = (item) => {
    setNewItem({
        title: item.title,
        type: item.type,
        url: item.type !== 'pdf' ? item.url : '', // Only prefill URL for links
        description: item.description || '',
        category: item.category || 'General',
        file: null // Reset file input
    });
    setEditId(item._id || item.id);
    setIsEditing(true);
    setShowModal(true);
  };

  // Open modal in Add mode
  const handleAdd = () => {
    setNewItem({ title: '', type: 'pdf', url: '', description: '', category: 'General', file: null });
    setIsEditing(false);
    setEditId(null);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('title', newItem.title);
      formData.append('type', newItem.type);
      formData.append('description', newItem.description);
      formData.append('category', newItem.category);

      if (newItem.type === 'pdf') {
        if (newItem.file) {
            formData.append('file', newItem.file);
        } else if (!isEditing) {
            // Require file only for new uploads
            alert("Please select a PDF file");
            setUploading(false);
            return;
        }
      } else {
        if (!newItem.url) return alert("Please enter a URL");
        formData.append('linkUrl', newItem.url);
      }

      // Determine URL and Method based on mode
      const url = isEditing 
        ? `${getBaseUrl()}/api/v1/library/${editId}`
        : `${getBaseUrl()}/api/v1/library`;
      
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: method,
        headers: {
          'Authorization': `Bearer ${user?.token}`
        },
        body: formData
      });

      const data = await res.json();
      
      if (data.success) {
        if (isEditing) {
            // Update item in list
            setItems(items.map(i => (i._id === editId || i.id === editId) ? data.data : i));
        } else {
            // Add new item
            setItems([data.data, ...items]);
        }
        setShowModal(false);
      } else {
        alert(data.message || "Operation failed");
      }
    } catch (err) {
      console.error(err);
      alert("Network error");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if(!confirm("Are you sure?")) return;
    try {
        const res = await fetch(`${getBaseUrl()}/api/v1/library/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${user?.token}` }
        });
        if(res.ok) {
            setItems(items.filter(i => (i._id || i.id) !== id));
        }
    } catch(e) { console.error(e); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-serif font-bold text-white">Library Manager</h2>
          <p className="text-white/50 text-sm mt-1">Manage documents and links for the public library.</p>
        </div>
        <button 
          onClick={handleAdd}
          className="bg-[#D4A574] text-[#0f172a] px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-white transition-colors shadow-lg shadow-[#D4A574]/20"
        >
          <Plus size={20} /> Add Resource
        </button>
      </div>

      <div className="bg-[#1e293b] rounded-xl border border-white/5 overflow-hidden shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead className="bg-black/20 text-[#D4A574] text-xs uppercase tracking-wider">
            <tr>
              <th className="p-4 pl-6">Title</th>
              <th className="p-4">Type</th>
              <th className="p-4">Category</th>
              <th className="p-4">Created</th>
              <th className="p-4 text-right pr-6">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm text-white/80">
            {loading ? (
                <tr><td colSpan="5" className="p-12 text-center text-white/40"><Loader2 className="animate-spin mx-auto"/></td></tr>
            ) : items.length === 0 ? (
                <tr><td colSpan="5" className="p-12 text-center text-white/40">No items in the library yet.</td></tr>
            ) : (
                items.map(item => (
                <tr key={item._id || item.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 pl-6 font-medium text-white">{item.title}</td>
                    <td className="p-4">
                        <div className={`inline-flex items-center gap-2 px-2 py-1 rounded-md border ${item.type === 'pdf' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                            {item.type === 'pdf' ? <FileText size={14}/> : <LinkIcon size={14}/>}
                            <span className="uppercase text-[10px] font-bold">{item.type}</span>
                        </div>
                    </td>
                    <td className="p-4">
                        <span className="bg-white/5 border border-white/10 px-2 py-1 rounded text-xs text-white/60">{item.category}</span>
                    </td>
                    <td className="p-4 text-white/40 text-xs font-mono">
                        {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right pr-6">
                        <div className="flex justify-end gap-2">
                            <button 
                                onClick={() => handleEdit(item)} 
                                className="text-blue-400 hover:bg-blue-500/10 p-2 rounded-lg transition-colors"
                                title="Edit"
                            >
                                <Edit2 size={16}/>
                            </button>
                            <button 
                                onClick={() => handleDelete(item._id || item.id)} 
                                className="text-red-400 hover:bg-red-500/10 p-2 rounded-lg transition-colors"
                                title="Delete"
                            >
                                <Trash2 size={16}/>
                            </button>
                        </div>
                    </td>
                </tr>
                ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-[#1e293b] w-full max-w-lg rounded-2xl border border-white/10 p-8 relative shadow-2xl animate-scale-up">
            <button onClick={() => setShowModal(false)} className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors"><X size={20}/></button>
            
            <h3 className="text-2xl font-serif font-bold text-white mb-6">
                {isEditing ? "Edit Resource" : "Add Resource"}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Type Selection */}
              <div className="grid grid-cols-2 gap-3 p-1 bg-black/30 rounded-xl">
                  {['pdf', 'article'].map(type => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setNewItem({...newItem, type})}
                        className={`py-2 rounded-lg text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                            newItem.type === type 
                                ? 'bg-[#D4A574] text-[#0f172a] shadow-lg' 
                                : 'text-white/40 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {type === 'pdf' ? <FileText size={16} /> : <LinkIcon size={16} />}
                        {type === 'pdf' ? 'PDF Document' : 'Link / Article'}
                      </button>
                  ))}
              </div>

              <div>
                <label className="text-xs text-[#D4A574] font-bold uppercase tracking-widest block mb-2">Title</label>
                <input required type="text" className="w-full bg-[#0f172a] border border-white/10 rounded-xl p-3 text-white focus:border-[#D4A574] outline-none transition-colors" placeholder="e.g. Ancient Astronomy of India" value={newItem.title} onChange={e => setNewItem({...newItem, title: e.target.value})} />
              </div>
              
              <div>
                <label className="text-xs text-[#D4A574] font-bold uppercase tracking-widest block mb-2">Category</label>
                <select className="w-full bg-[#0f172a] border border-white/10 rounded-xl p-3 text-white focus:border-[#D4A574] outline-none" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}>
                    <option value="General">General</option>
                    <option value="Scientific">Scientific</option>
                    <option value="Heritage">Heritage</option>
                </select>
              </div>

              {newItem.type === 'pdf' ? (
                 <div>
                    <label className="text-xs text-[#D4A574] font-bold uppercase tracking-widest block mb-2">
                        {isEditing ? "Update PDF (Optional)" : "PDF Document"}
                    </label>
                    <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:border-[#D4A574]/50 transition-colors group cursor-pointer relative bg-[#0f172a]">
                        <input type="file" accept="application/pdf" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                        <div className="flex flex-col items-center gap-2">
                             {newItem.file ? (
                                <><CheckCircle className="text-green-400" size={32} /><span className="text-sm text-white font-medium">{newItem.file.name}</span></>
                             ) : (
                                <><UploadCloud className="text-white/30 group-hover:text-[#D4A574]" size={32} />
                                <span className="text-sm text-white/50">
                                    {isEditing ? "Drop new PDF to replace" : "Click or drag PDF here"}
                                </span></>
                             )}
                        </div>
                    </div>
                 </div>
              ) : (
                 <div>
                    <label className="text-xs text-[#D4A574] font-bold uppercase tracking-widest block mb-2">External URL</label>
                    <input required type="url" className="w-full bg-[#0f172a] border border-white/10 rounded-xl p-3 text-white focus:border-[#D4A574] outline-none font-mono text-sm" placeholder="https://..." value={newItem.url} onChange={e => setNewItem({...newItem, url: e.target.value})} />
                 </div>
              )}

              <div>
                <label className="text-xs text-[#D4A574] font-bold uppercase tracking-widest block mb-2">Description</label>
                <textarea className="w-full bg-[#0f172a] border border-white/10 rounded-xl p-3 text-white focus:border-[#D4A574] outline-none h-24 resize-none" placeholder="Brief summary of the resource..." value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} />
              </div>

              <button disabled={uploading} type="submit" className="w-full bg-[#D4A574] text-[#0f172a] font-bold py-4 rounded-xl hover:bg-white transition-all shadow-lg shadow-[#D4A574]/20 flex justify-center items-center gap-2 mt-2">
                 {uploading ? <><Loader2 className="animate-spin" /> {isEditing ? "Updating..." : "Uploading..."}</> : (isEditing ? "Update Resource" : "Add to Library")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
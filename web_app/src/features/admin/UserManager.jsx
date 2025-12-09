import React, { useState, useEffect } from 'react';
import { Loader2, Mail, Phone, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const UserManager = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/v1/users', {
        headers: { 'Authorization': `Bearer ${user?.token}` }
      });
      const data = await res.json();
      
      if (data.success) {
        if (Array.isArray(data.data)) {
          setUsers(data.data);
        } else if (data.data && Array.isArray(data.data.users)) {
          setUsers(data.data.users);
        } else {
          setUsers([]);
        }
      } else {
        setUsers([]);
      }
    } catch (e) {
      console.error("Error fetching users:", e);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Are you sure you want to delete user "${name}"? This action cannot be undone.`)) return;

    try {
      const res = await fetch(`/api/v1/users/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user?.token}` }
      });

      if (res.ok) {
        setUsers(users.filter(u => (u.id || u._id) !== id));
      } else {
        const err = await res.json();
        alert(err.message || "Failed to delete user");
      }
    } catch (err) {
      console.error("Delete failed", err);
      alert("Network error");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-serif font-bold text-white">Registered Users</h2>
      
      <div className="bg-[#1e293b] rounded-xl border border-white/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-black/20 text-[#D4A574] text-xs uppercase tracking-wider">
              <th className="p-4">User</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Role</th>
              <th className="p-4 text-right">Joined</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr><td colSpan="5" className="p-8 text-center text-white/50"><Loader2 className="animate-spin mx-auto"/></td></tr>
            ) : !users || users.length === 0 ? (
              <tr><td colSpan="5" className="p-8 text-center text-white/50">No users found.</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u.id || u._id} className="hover:bg-white/5 transition-colors group">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#D4A574] text-[#0f172a] flex items-center justify-center font-bold text-xs overflow-hidden">
                        {u.profileImage ? (
                          <img src={u.profileImage} alt="avatar" className="w-full h-full object-cover" />
                        ) : (
                          (u.name?.charAt(0) || "U")
                        )}
                      </div>
                      <div>
                        <div className="text-white font-medium text-sm">{u.name || "Unknown"}</div>
                        <div className="text-white/40 text-xs">@{u.username || "user"}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="space-y-1">
                      {u.email && <div className="flex items-center gap-2 text-xs text-white/60"><Mail size={12}/> {u.email}</div>}
                      {u.phone && <div className="flex items-center gap-2 text-xs text-white/60"><Phone size={12}/> {u.phone}</div>}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-1 bg-blue-500/10 text-blue-400 rounded text-xs font-bold uppercase tracking-wider border border-blue-500/20">Member</span>
                  </td>
                  <td className="p-4 text-right text-xs text-white/40 font-mono">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => handleDelete(u.id || u._id, u.name)}
                      className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                      title="Delete User"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { Loader2, Mail, Phone, Trash2, Shield, User as UserIcon, CheckCircle } from 'lucide-react';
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
      // Fetch users from the secure backend API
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

  // Helper to determining badge color based on role
  const getRoleBadgeStyle = (role) => {
    switch (role) {
      case 'Admin':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'Staff':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Member':
      default:
        return 'bg-green-500/10 text-green-400 border-green-500/20';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-serif font-bold text-white">Registered Users</h2>
          <p className="text-white/50 text-sm mt-1">Manage user access and roles</p>
        </div>
        <div className="text-xs font-mono text-white/40">
          Total Users: {users.length}
        </div>
      </div>
      
      <div className="bg-[#1e293b] rounded-xl border border-white/5 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-black/20 text-[#D4A574] text-xs uppercase tracking-wider border-b border-white/5">
                <th className="p-4 pl-6">User Identity</th>
                <th className="p-4">Contact Info</th>
                <th className="p-4">Role</th>
                <th className="p-4 text-right">Joined Date</th>
                <th className="p-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-12 text-center">
                    <Loader2 className="animate-spin mx-auto text-[#D4A574] mb-2" size={24} />
                    <span className="text-white/50 text-xs">Loading encrypted data...</span>
                  </td>
                </tr>
              ) : !users || users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-white/50">
                    No users found in the database.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id || u._id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-[#D4A574] text-[#0f172a] flex items-center justify-center font-bold text-sm overflow-hidden shadow-lg border-2 border-[#D4A574]/20">
                          {u.profileImage ? (
                            <img src={u.profileImage} alt="avatar" className="w-full h-full object-cover" />
                          ) : (
                            (u.name?.charAt(0) || "U").toUpperCase()
                          )}
                        </div>
                        <div>
                          <div className="text-white font-bold text-sm flex items-center gap-2">
                            {u.name || "Unknown"}
                            {u.role === 'Admin' && <Shield size={12} className="text-purple-400" />}
                          </div>
                          <div className="text-white/40 text-xs font-mono">@{u.username || "user"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1.5">
                        {u.email ? (
                          <div className="flex items-center gap-2 text-xs text-white/70">
                            <Mail size={12} className="text-white/30"/> {u.email}
                          </div>
                        ) : u.phone ? (
                          <div className="flex items-center gap-2 text-xs text-white/70">
                            <Phone size={12} className="text-white/30"/> {u.phone}
                          </div>
                        ) : (
                          <span className="text-white/20 text-xs italic">No contact info</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getRoleBadgeStyle(u.role || 'Member')}`}>
                        {u.role === 'Admin' && <Shield size={10} />}
                        {u.role || 'Member'}
                      </span>
                    </td>
                    <td className="p-4 text-right text-xs text-white/40 font-mono">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : "-"}
                    </td>
                    <td className="p-4 text-right pr-6">
                      <button 
                        onClick={() => handleDelete(u.id || u._id, u.name)}
                        className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-all opacity-50 group-hover:opacity-100"
                        title="Delete User"
                        disabled={u.role === 'Admin'} // Prevent deleting admins easily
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
    </div>
  );
};
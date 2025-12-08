import React, { useState, useEffect } from 'react';
import { Trash2, MessageCircle, Heart, Loader2, FileText, Video } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

// Helper to construct full URL
const getFileUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  // Use the global BASE_URL or default to localhost:7000 (Backend Port)
  const baseUrl = window.BASE_URL || 'http://localhost:7000';
  return `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
};

export const CommunityModerator = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await fetch('/api/v1/posts?limit=50', { 
        headers: { 'Authorization': `Bearer ${user?.token}` }
      });
      const data = await res.json();
      
      if (data.success) {
        if (Array.isArray(data.data)) {
          setPosts(data.data);
        } else if (data.data && Array.isArray(data.data.posts)) {
          setPosts(data.data.posts);
        } else {
          setPosts([]);
        }
      }
    } catch (err) {
      console.error(err);
      setPosts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminDelete = async (postId) => {
    if (!confirm("ADMIN ACTION: Are you sure you want to force delete this post?")) return;
    
    try {
      const res = await fetch(`/api/v1/posts/${postId}/admin`, {
        method: 'DELETE',
        headers: { 
          'Authorization': `Bearer ${user?.token}` 
        }
      });
      
      const data = await res.json();

      if (res.ok && data.success) {
        setPosts(prev => prev.filter(p => (p.id || p._id) !== postId));
      } else {
        alert(data.message || "Failed to delete post.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error occurred.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-serif font-bold text-white">Community Moderation</h2>
          <p className="text-white/50 text-sm mt-1">Review and remove inappropriate content</p>
        </div>
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          <div className="text-center py-20 text-white/50"><Loader2 className="animate-spin mx-auto mb-2"/> Loading Feed...</div>
        ) : !posts || posts.length === 0 ? (
          <div className="text-center py-20 text-white/50">No posts found.</div>
        ) : (
          posts.map(post => (
            <div key={post.id || post._id} className="bg-[#1e293b] border border-white/5 rounded-xl p-6 flex gap-4 group hover:border-white/10 transition-colors">
              <div className="w-12 h-12 rounded-full bg-[#D4A574] flex items-center justify-center text-[#0f172a] font-bold text-lg flex-shrink-0 overflow-hidden">
                {post.author?.profileImage ? (
                  <img src={getFileUrl(post.author.profileImage)} alt="avatar" className="w-full h-full object-cover" />
                ) : (
                  (post.author?.name?.charAt(0) || "U")
                )}
              </div>
              
              <div className="flex-1 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-white text-base">{post.author?.name || "Unknown User"}</h4>
                    <span className="text-xs text-white/40">{new Date(post.createdAt).toLocaleDateString()} at {new Date(post.createdAt).toLocaleTimeString()}</span>
                  </div>
                  <button 
                    onClick={() => handleAdminDelete(post.id || post._id)}
                    className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                    title="Force Delete (Admin)"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <p className="text-white/80 leading-relaxed text-sm">{post.text || post.content}</p>

                {/* Media Attachments Preview */}
                {post.files && post.files.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto py-2">
                    {post.files.map((m, i) => {
                      // Normalize type check
                      const type = (m.type || m.fileType || 'unknown').toLowerCase();
                      const isImage = type.includes('image') || type.includes('photo') || type.includes('jpg') || type.includes('png');
                      const isVideo = type.includes('video') || type.includes('mp4');
                      const isPDF = type.includes('pdf');
                      const fileUrl = getFileUrl(m.url || m.path);

                      if (isImage) {
                        return (
                          <img 
                            key={i} 
                            src={fileUrl} 
                            alt="attachment" 
                            className="h-32 rounded-lg border border-white/10 object-cover bg-black/20" 
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        );
                      }
                      
                      return (
                        <div key={i} className="h-32 w-32 bg-black/20 rounded-lg flex flex-col items-center justify-center border border-white/10 text-white/50 text-xs p-2 text-center shrink-0">
                          {isVideo ? <Video size={24} className="mb-2 text-[#D4A574]"/> : 
                           isPDF ? <FileText size={24} className="mb-2 text-red-400"/> :
                           <FileText size={24} className="mb-2"/>}
                          <span className="truncate w-full font-bold">{m.type}</span>
                          <span className="truncate w-full opacity-60 text-[10px]">{m.originalName || "File"}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex gap-6 pt-2 border-t border-white/5">
                  <span className="text-xs font-medium text-white/40 flex items-center gap-2">
                    <Heart size={14} /> {post.likesCount || 0} Likes
                  </span>
                  <span className="text-xs font-medium text-white/40 flex items-center gap-2">
                    <MessageCircle size={14} /> {post.commentsCount || 0} Comments
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
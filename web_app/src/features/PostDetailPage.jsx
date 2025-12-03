import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  Heart,
  Share2,
  MessageSquare,
  XCircle,
  Send,
  Trash2,
  FileText,
  Image as ImageIcon,
  Video as VideoIcon,
  User,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "../context/AuthContext";

// --- 1. HELPER FUNCTIONS ---
const getFileIcon = (fileName) => {
  if (!fileName) return <FileText size={20} className="text-gray-400" />;
  const extension = fileName.split(".").pop().toLowerCase();
  switch (extension) {
    case "pdf":
      return <FileText size={20} className="text-red-400" />;
    case "doc":
    case "docx":
      return <FileText size={20} className="text-blue-400" />;
    case "xls":
    case "xlsx":
      return <FileText size={20} className="text-green-400" />;
    case "jpg":
    case "jpeg":
    case "png":
      return <ImageIcon size={20} className="text-purple-400" />;
    case "mp4":
    case "mov":
      return <VideoIcon size={20} className="text-blue-400" />;
    default:
      return <FileText size={20} className="text-gray-400" />;
  }
};

// --- 2. MEDIA DISPLAY COMPONENT ---
const MediaDisplay = ({ media, isCompact = false, showFull = false }) => {
  if (!media || media.length === 0) return null;

  const isUrl = (path) =>
    path && (path.startsWith("http://") || path.startsWith("https://"));

  const gridClass = showFull
    ? "flex flex-col gap-6"
    : `grid gap-1 ${media.length > 1 ? "grid-cols-2" : "grid-cols-1"}`;

  return (
    <div className={`mt-4 ${gridClass}`}>
      {media.map((item, index) => {
        if (!item) return null;
        if (!showFull && index > 3) return null;

        const mediaUrl = isUrl(item.url)
          ? item.url
          : `${window.BASE_URL || ""}${item.url}`;
        const sizeClass = showFull
          ? "w-full h-auto max-h-[80vh] object-contain bg-black/50 rounded-lg"
          : isCompact
          ? "h-20 w-20 object-cover rounded-lg"
          : "h-48 w-full object-cover rounded-lg";

        const commonProps = {
          className: `${sizeClass} border border-white/10`,
        };

        if (item.type === "photo") {
          return (
            <div
              key={index}
              className={
                showFull
                  ? "w-full flex justify-center bg-black/20 rounded-xl overflow-hidden"
                  : ""
              }
            >
              <img
                src={mediaUrl}
                alt="Post Media"
                crossOrigin="anonymous"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
                {...commonProps}
              />
            </div>
          );
        } else if (item.type === "video") {
          return (
            <div
              key={index}
              className={
                showFull
                  ? "w-full flex justify-center bg-black/20 rounded-xl overflow-hidden"
                  : ""
              }
            >
              <video controls crossOrigin="anonymous" {...commonProps}>
                <source src={mediaUrl} type={item.mimeType} />
              </video>
            </div>
          );
        } else {
          return (
            <a
              key={index}
              href={mediaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-center bg-gray-700 rounded-lg text-white hover:bg-gray-600 transition-colors ${
                showFull ? "p-8 w-full" : "h-32 w-full"
              }`}
            >
              {getFileIcon(item.filename || "")}
              <span className="ml-3 text-sm text-center">
                {item.originalName || item.filename || "View File"}
              </span>
            </a>
          );
        }
      })}
    </div>
  );
};

// --- 3. MAIN PAGE COMPONENT ---
export const PostDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation(); // Retrieve state passed from CommunityPage
  const { user } = useAuth();

  // Use passed state as initial post data to prevent "Unknown User" while loading
  const [post, setPost] = useState(location.state?.post || null);
  const [loading, setLoading] = useState(!location.state?.post); // Only load if no state
  const [error, setError] = useState(null);

  const [comments, setComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);

  useEffect(() => {
    const fetchPostDetails = async () => {
      try {
        const userIdParam = user ? `?user_id=${user.uid}` : "";
        const baseUrl = window.BASE_URL || "http://localhost:5000";
        const response = await fetch(
          `${baseUrl}/api/v1/posts/${id}${userIdParam}`
        );

        if (!response.ok) throw new Error("Post not found");

        const data = await response.json();
        if (data.data) {
          // Merge fetched data with existing state if needed, or overwrite
          setPost((prev) => ({ ...prev, ...data.data }));
          fetchComments();
        }
      } catch (err) {
        console.error("Error fetching post:", err);
        // If we have state from feed, don't show error page, just log it
        if (!post) setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    // Always fetch comments and fresh post data (e.g. for updated likes/comments count)
    if (id) fetchPostDetails();
  }, [id, user]);

  const fetchComments = async () => {
    try {
      const baseUrl = window.BASE_URL || "http://localhost:5000";
      const response = await fetch(`${baseUrl}/api/v1/posts/${id}/comments`);
      const data = await response.json();
      if (data.success) setComments(data.data.comments || []);
    } catch (err) {
      console.error("Failed to load comments");
    }
  };

  const handleToggleLike = async () => {
    if (!user || user.isAnonymous) {
      alert("Please login to like posts.");
      return;
    }

    // Optimistic Update
    const wasLiked = post.isLiked;
    setPost((prev) => ({
      ...prev,
      isLiked: !wasLiked,
      likesCount: wasLiked ? prev.likesCount - 1 : prev.likesCount + 1,
    }));

    try {
      const baseUrl = window.BASE_URL || "http://localhost:5000";
      const response = await fetch(`${baseUrl}/api/v1/posts/${id}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.uid }),
      });
      if (!response.ok) throw new Error("Failed");
    } catch (err) {
      setPost((prev) => ({
        ...prev,
        isLiked: wasLiked,
        likesCount: wasLiked ? prev.likesCount + 1 : prev.likesCount - 1,
      }));
      alert("Failed to update like");
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!user || user.isAnonymous) {
      alert("Please login to comment.");
      return;
    }
    if (!newCommentText.trim()) return;

    setCommentLoading(true);
    try {
      const baseUrl = window.BASE_URL || "http://localhost:5000";
      const formData = new FormData();
      formData.append("user_id", user.uid);
      formData.append("text", newCommentText);

      const response = await fetch(`${baseUrl}/api/v1/posts/${id}/comments`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Failed");

      setNewCommentText("");
      fetchComments();
    } catch (err) {
      alert("Failed to post comment");
    } finally {
      setCommentLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      const baseUrl = window.BASE_URL || "http://localhost:5000";
      await fetch(`${baseUrl}/api/v1/comments/${commentId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.uid }),
      });
      fetchComments();
    } catch (e) {
      alert("Could not delete comment");
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-[#1E293B] flex items-center justify-center text-[#D4A574]">
        <Loader2 className="animate-spin" size={40} />
      </div>
    );
  if (error && !post)
    return (
      <div className="min-h-screen bg-[#1E293B] flex items-center justify-center text-white">
        <p>{error}</p>
      </div>
    );
  if (!post) return null;

  // Robust Author Check
  const authorData = post.author || {};
  const authorName = authorData.name || authorData.username || "Unknown User";
  const authorInitial = authorData.username
    ? authorData.username[0].toUpperCase()
    : authorName[0]?.toUpperCase() || "?";

  return (
    <div className="min-h-screen bg-[#1E293B] text-white p-6 pb-20">
      <div className="max-w-5xl mx-auto">
        <div className="sticky top-0 z-20 bg-[#1E293B]/95 backdrop-blur-sm py-4 mb-6 border-b border-white/5 flex items-center justify-between">
          <button
            onClick={() => navigate("/community")}
            className="flex items-center text-white/60 hover:text-[#D4A574] transition-colors group"
          >
            <ArrowLeft
              className="mr-2 group-hover:-translate-x-1 transition-transform"
              size={20}
            />{" "}
            <span className="font-bold text-sm uppercase tracking-wider">
              Back to Feed
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#2D3E5F]/40 border border-white/10 rounded-2xl overflow-hidden shadow-xl">
              <div className="p-6 border-b border-white/10 flex items-center gap-4 bg-[#2D3E5F]/60">
                <div className="w-12 h-12 rounded-full bg-[#1E293B] flex items-center justify-center font-bold text-lg border border-white/10 text-white overflow-hidden">
                  {authorInitial}
                </div>
                <div>
                  <h1 className="text-lg font-bold text-white leading-tight">
                    {authorName}
                  </h1>
                  <p className="text-xs text-[#D4A574] font-medium mt-0.5">
                    {authorData.role || "Member"} •{" "}
                    {post.createdAt
                      ? formatDistanceToNow(new Date(post.createdAt), {
                          addSuffix: true,
                        })
                      : ""}
                  </p>
                </div>
              </div>
              <div className="p-6 bg-[#1E293B]/30">
                {post.text && (
                  <p className="text-white/90 text-lg leading-relaxed whitespace-pre-wrap mb-6">
                    {post.text}
                  </p>
                )}
                <MediaDisplay
                  media={post.files || post.originalPost?.files || []}
                  isCompact={false}
                  showFull={true}
                />
              </div>
              <div className="px-6 py-4 bg-[#1E293B]/60 border-t border-white/10 flex gap-6 text-sm font-medium">
                <button
                  onClick={handleToggleLike}
                  className={`flex items-center gap-2 transition-colors ${
                    post.isLiked
                      ? "text-[#D4A574]"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <Heart size={20} fill={post.isLiked ? "#D4A574" : "none"} />{" "}
                  <span>{post.likesCount || 0} Likes</span>
                </button>
                <div className="flex items-center gap-2 text-white/60">
                  <MessageSquare size={20} />{" "}
                  <span>{comments.length} Comments</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-[#0F172A]/50 border border-white/10 rounded-2xl flex flex-col h-[calc(100vh-140px)] sticky top-24">
              <div className="p-4 border-b border-white/10 bg-[#1E293B]/80 rounded-t-2xl">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <MessageSquare size={18} className="text-[#D4A574]" />{" "}
                  Discussion
                </h3>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {comments.length === 0 ? (
                  <div className="text-center text-white/30 py-10 text-sm">
                    No comments yet.
                    <br />
                    Be the first to share your thoughts!
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="group">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#2D3E5F] flex items-center justify-center text-xs font-bold shrink-0">
                          {comment.author?.username?.[0]?.toUpperCase() || (
                            <User size={12} />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="bg-[#1E293B] p-3 rounded-2xl rounded-tl-none border border-white/5">
                            <div className="flex justify-between items-baseline mb-1">
                              <span className="font-bold text-sm text-white/90">
                                {comment.author?.name || "User"}
                              </span>
                              <span className="text-[10px] text-white/40">
                                {formatDistanceToNow(
                                  new Date(comment.createdAt)
                                )}
                              </span>
                            </div>
                            <p className="text-sm text-white/80 leading-relaxed">
                              {comment.text}
                            </p>
                          </div>
                          <div className="flex items-center gap-4 mt-1 ml-2">
                            {user &&
                              comment.author &&
                              user.uid === comment.author.id && (
                                <button
                                  onClick={() =>
                                    handleDeleteComment(comment.id)
                                  }
                                  className="text-[10px] text-red-400 hover:underline flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 size={10} /> Delete
                                </button>
                              )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="p-4 bg-[#1E293B] border-t border-white/10 rounded-b-2xl">
                <form onSubmit={handleAddComment} className="relative">
                  <input
                    className="w-full bg-[#0F172A] border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-[#D4A574] transition-colors placeholder-white/30"
                    placeholder="Add a comment..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                  />
                  <button
                    disabled={commentLoading || !newCommentText.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-[#D4A574] text-[#1E293B] rounded-lg hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {commentLoading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

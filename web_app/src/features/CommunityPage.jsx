import React, { useState, useEffect, useRef } from "react";
import {
  Users,
  Loader2,
  Heart,
  MessageSquare,
  Share2,
  MoreVertical,
  Edit,
  Trash2,
  Info,
  XCircle,
  Image as ImageIcon,
  Video,
  FileText,
  Music,
  PlusCircle,
  Send,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "../context/AuthContext";

const AppColors = {
  deepNavy: "#1E293B",
  midNavy: "#2D3E5F",
  gold: "#D4A574",
  cyan: "#06B6D4",
  glassBorder: "rgba(255, 255, 255, 0.1)",
};

const getFileIcon = (fileName) => {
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
      return <Video size={20} className="text-blue-400" />;
    default:
      return <FileText size={20} className="text-gray-400" />;
  }
};

const BROKEN_IMAGE_PLACEHOLDER =
  "https://via.placeholder.com/400x300?text=Image+Not+Found";

export const MediaDisplay = ({
  media,
  isCompact = false,
  showFull = false,
}) => {
  if (!media || media.length === 0) return null;

  const isUrl = (path) =>
    path && (path.startsWith("http://") || path.startsWith("https://"));

  const gridClass = showFull
    ? "flex flex-col gap-4"
    : `grid gap-1 ${media.length > 1 ? "grid-cols-2" : "grid-cols-1"}`;

  return (
    <div className={`mt-3 ${gridClass}`}>
      {media.map((item, index) => {
        if (!item) return null;
        if (!showFull && index > 3) return null;

        if (!showFull && index === 3 && media.length > 4) {
          return (
            <div
              key={index}
              className="bg-gray-800 rounded-lg flex items-center justify-center h-32 border border-white/10 text-white/50 text-sm font-bold"
            >
              +{media.length - 3} more
            </div>
          );
        }

        const mediaUrl = isUrl(item.url)
          ? item.url
          : `${window.BASE_URL || ""}${item.url}`;

        const sizeClass = showFull
          ? "w-full h-auto max-h-[80vh] object-contain bg-black/50"
          : isCompact
          ? "h-20 w-20 object-cover"
          : "h-48 w-full object-cover";

        const commonProps = {
          className: `rounded-lg ${sizeClass} border border-glassBorder`,
        };

        if (item.type === "photo") {
          return (
            <img
              key={index}
              src={mediaUrl}
              alt="Post Media"
              crossOrigin="anonymous"
              onError={(e) => {
                e.target.style.display = "none";
              }}
              {...commonProps}
            />
          );
        } else if (item.type === "video") {
          return (
            <video
              key={index}
              controls={showFull}
              crossOrigin="anonymous"
              {...commonProps}
            >
              <source src={mediaUrl} type={item.mimeType} />
            </video>
          );
        } else {
          return (
            <a
              key={index}
              href={mediaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className={`flex items-center justify-center bg-gray-700 rounded-lg text-white hover:bg-gray-600 transition-colors ${
                showFull ? "p-6" : "h-32 w-full"
              }`}
            >
              {getFileIcon(item.filename || "")}
              <span className="ml-2 text-sm text-center truncate px-2">
                {item.filename || "View File"}
              </span>
            </a>
          );
        }
      })}
    </div>
  );
};

const PostCreationWidget = ({ user, onSubmit, onLoginRequired }) => {
  const [content, setContent] = useState("");
  const [mediaFiles, setMediaFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    setMediaFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || user.isAnonymous) {
      onLoginRequired();
      return;
    }
    if (content.trim() === "" && mediaFiles.length === 0) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("user_id", user.uid);
      formData.append("text", content);
      mediaFiles.forEach((file) => {
        const fileType = file.type.split("/")[0];
        if (fileType === "image") formData.append("photo", file);
        else if (fileType === "video") formData.append("video", file);
        else if (fileType === "audio") formData.append("audio", file);
        else if (fileType === "application" && file.type === "application/pdf")
          formData.append("pdf", file);
        else formData.append("document", file);
      });

      const response = await fetch(`${window.BASE_URL}/api/v1/posts`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to create post");

      await onSubmit();
      setContent("");
      setMediaFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = null;
    } catch (error) {
      console.error("Error creating post:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 p-4 rounded-xl shadow-lg mb-8 max-w-2xl mx-auto">
      <h3 className="text-white font-bold mb-3 text-lg">Create New Post</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          className="w-full p-3 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gold border border-white/10"
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows="3"
        ></textarea>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 overflow-x-auto">
            <input
              type="file"
              multiple
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer text-gold flex items-center gap-2 border border-gold/50 px-3 py-2 rounded-lg hover:bg-gold/10 transition-colors text-sm whitespace-nowrap"
            >
              <PlusCircle size={18} /> Add Media
            </label>
            <div className="flex flex-wrap gap-2">
              {mediaFiles.map((file, index) => (
                <span
                  key={index}
                  className="bg-gray-700 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 whitespace-nowrap"
                >
                  {getFileIcon(file.name)} {file.name}
                </span>
              ))}
            </div>
          </div>
          <button
            type="submit"
            className="bg-gold text-deepNavy font-bold py-2 px-6 rounded-xl hover:bg-opacity-90 transition-all flex items-center justify-center ml-2"
            disabled={loading}
          >
            {loading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Send size={20} />
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export const CommunityPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchPosts = async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const userIdParam = user ? `&user_id=${user.uid}` : "";
      const response = await fetch(
        `${window.BASE_URL}/api/v1/posts?page=${page}&limit=18${userIdParam}`
      );
      if (!response.ok) throw new Error("Failed to fetch posts");
      const result = await response.json();
      setPosts(result.data.posts);
      setTotalPages(result.data.totalPages);
      setCurrentPage(result.data.page);
    } catch (err) {
      setError(err.message || "Failed to load posts.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async () => {
    await fetchPosts(1);
  };
  const handleLoginRequired = () => {
    navigate("/login");
  };
  const stopProp = (e) => {
    e.stopPropagation();
  };

  // --- UPDATED NAVIGATION HANDLER ---
  // We now pass the entire `post` object in state
  const handlePostClick = (post) => {
    navigate(`/community/post/${post.id}`, { state: { post } });
  };

  const handleToggleLike = async (e, postId) => {
    stopProp(e);
    if (!user || user.isAnonymous) {
      handleLoginRequired();
      return;
    }
    try {
      const response = await fetch(
        `${window.BASE_URL}/api/v1/posts/${postId}/like`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: user.uid }),
        }
      );
      if (!response.ok) throw new Error("Failed");
      await fetchPosts(currentPage);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeletePost = async (e, postId) => {
    stopProp(e);
    if (!user || user.isAnonymous) return;
    if (!window.confirm("Are you sure?")) return;
    try {
      const response = await fetch(
        `${window.BASE_URL}/api/v1/posts/${postId}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: user.uid }),
        }
      );
      if (!response.ok) throw new Error("Failed");
      await fetchPosts(currentPage);
    } catch (err) {
      alert(err.message);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [user]);

  return (
    <div className="min-h-screen bg-deepNavy text-white p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-serif font-bold text-gold mb-6 flex items-center justify-center">
          <Users size={28} className="mr-3 opacity-70" /> Cosmic Community
        </h1>
        <PostCreationWidget
          user={user}
          onSubmit={handleCreatePost}
          onLoginRequired={handleLoginRequired}
        />
        {loading && (
          <div className="flex justify-center py-8">
            <Loader2 size={32} className="animate-spin text-gold" />
          </div>
        )}
        {error && (
          <div className="bg-red-900/20 text-red-400 p-4 rounded-lg flex items-center justify-center mt-4">
            <XCircle size={20} className="mr-2" /> {error}
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <div
              key={post.id}
              onClick={() => handlePostClick(post)} // UPDATED HERE
              className="bg-midNavy/40 border border-glassBorder p-5 rounded-xl shadow-lg hover:shadow-2xl hover:bg-midNavy/60 transition-all cursor-pointer flex flex-col h-full group"
            >
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 rounded-full bg-deepNavy flex items-center justify-center text-white font-bold text-sm mr-3 flex-shrink-0 border border-glassBorder">
                  {post.author.username
                    ? post.author.username[0].toUpperCase()
                    : "?"}
                </div>
                <div className="overflow-hidden">
                  <p className="font-bold text-white truncate text-sm">
                    {post.author.name || post.author.username}
                  </p>
                  <p className="text-xs text-gold">
                    {formatDistanceToNow(new Date(post.createdAt))} ago
                  </p>
                </div>
                {user && user.uid === post.author.id && (
                  <button
                    onClick={(e) => handleDeletePost(e, post.id)}
                    className="ml-auto text-white/20 hover:text-red-400 p-1"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              {post.text && (
                <p className="text-white/80 text-sm mb-3 line-clamp-3 leading-relaxed">
                  {post.text}
                </p>
              )}
              {post.isReshare && (
                <div className="mb-2 text-xs text-cyan flex items-center">
                  <Share2 size={12} className="mr-1" /> Reshared content
                </div>
              )}
              <div className="mb-4 flex-1">
                <MediaDisplay
                  media={post.files || post.originalPost?.files}
                  isCompact={false}
                  showFull={false}
                />
              </div>
              <div className="border-t border-glassBorder pt-3 flex justify-between items-center text-sm mt-auto">
                <button
                  onClick={(e) => handleToggleLike(e, post.id)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors ${
                    post.isLiked
                      ? "text-gold bg-gold/10"
                      : "text-white/60 hover:bg-white/10"
                  }`}
                >
                  <Heart
                    size={16}
                    fill={post.isLiked ? AppColors.gold : "none"}
                  />
                  <span>{post.likesCount}</span>
                </button>
                <div className="flex items-center gap-1 px-3 py-1.5 text-white/60">
                  <MessageSquare size={16} />
                  <span>{post.commentsCount}</span>
                </div>
                <button
                  onClick={(e) => {
                    stopProp(e);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 text-white/60 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <Share2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

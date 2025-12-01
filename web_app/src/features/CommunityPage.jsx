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
  Link as LinkIcon,
  PlusCircle,
  Send,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "../context/AuthContext"; // Assuming an AuthContext for user data

// Placeholder for styling constants (to mimic Dart's AppColors)
const AppColors = {
  deepNavy: "#1E293B",
  midNavy: "#2D3E5F",
  gold: "#D4A574",
  cyan: "#06B6D4",
  glassBorder: "rgba(255, 255, 255, 0.1)",
};

// Helper to get file icon and color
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
    case "ppt":
    case "pptx":
      return <FileText size={20} className="text-orange-400" />;
    case "txt":
    case "csv":
      return <FileText size={20} className="text-gray-400" />;
    case "jpg":
    case "jpeg":
    case "png":
    case "gif":
    case "webp":
      return <ImageIcon size={20} className="text-purple-400" />;
    case "mp4":
    case "mov":
    case "avi":
    case "webm":
      return <Video size={20} className="text-blue-400" />;
    case "mp3":
    case "wav":
    case "ogg":
    case "aac":
      return <Music size={20} className="text-green-400" />;
    default:
      return <FileText size={20} className="text-gray-400" />;
  }
};

// Placeholder for PostCreationWidget (will be implemented separately)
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

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create post");
      }

      await onSubmit(); // Refresh posts
      setContent("");
      setMediaFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = null; // Clear file input
    } catch (error) {
      console.error("Error creating post:", error);
      alert(error.message); // Simple alert for now
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 p-4 rounded-xl shadow-lg mb-6">
      <h3 className="text-white font-bold mb-3 text-lg">Create New Post</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          className="w-full p-3 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gold border border-white/10"
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows="4"
        ></textarea>
        <div className="flex items-center space-x-3">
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
            className="cursor-pointer text-gold flex items-center gap-2 border border-gold/50 px-3 py-2 rounded-lg hover:bg-gold/10 transition-colors text-sm"
          >
            <PlusCircle size={18} /> Add Media
          </label>
          <div className="flex flex-wrap gap-2">
            {mediaFiles.map((file, index) => (
              <span
                key={index}
                className="bg-gray-700 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1"
              >
                {getFileIcon(file.name)} {file.name}
              </span>
            ))}
          </div>
        </div>
        <button
          type="submit"
          className="w-full bg-gold text-deepNavy font-bold py-3 rounded-xl hover:bg-opacity-90 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={loading}
        >
          {loading ? (
            <Loader2 size={20} className="animate-spin mr-2" />
          ) : (
            <Send size={20} className="mr-2" />
          )}{" "}
          Post
        </button>
      </form>
    </div>
  );
};

const MediaDisplay = ({ media, isCompact = false }) => {
  if (!media || media.length === 0) return null;

  const isUrl = (path) =>
    path.startsWith("http://") || path.startsWith("https://");

  // For simplicity, showing only the first media item for now or as thumbnails
  return (
    <div
      className={`mt-3 grid gap-2 ${
        media.length > 1 ? "grid-cols-2" : "grid-cols-1"
      }`}
    >
      {media.map((item, index) => {
        const mediaUrl = isUrl(item.url)
          ? item.url
          : `${window.BASE_URL}${item.url}`;
        console.log("Generated mediaUrl:", mediaUrl, "item:", item); // Add this line
        const commonProps = {
          key: index,
          className: `rounded-lg object-cover ${
            isCompact ? "h-20 w-20" : "h-48 w-full"
          } border border-glassBorder`,
        };

        if (item.type === "photo") {
          return <img src={mediaUrl} alt="Post Media" {...commonProps} />;
        } else if (item.type === "video") {
          return (
            <video controls {...commonProps}>
              <source src={mediaUrl} type={item.mimeType} />
              Your browser does not support the video tag.
            </video>
          );
        } else if (item.type === "pdf") {
          return (
            <a
              href={mediaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center p-3 bg-gray-700 rounded-lg text-white hover:bg-gray-600 transition-colors h-48 w-full"
            >
              <FileText size={40} className="text-red-400 mr-2" />
              <span className="text-sm text-center">
                {item.filename || "View PDF"}
              </span>
            </a>
          );
        } else {
          // Generic document/audio display
          return (
            <a
              href={mediaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center p-3 bg-gray-700 rounded-lg text-white hover:bg-gray-600 transition-colors h-48 w-full"
            >
              {getFileIcon(item.filename || "")}{" "}
              <span className="ml-2 text-sm text-center">
                {item.filename || "View File"}
              </span>
            </a>
          );
        }
      })}
    </div>
  );
};

// New Comments Modal Component
const CommentsModal = ({
  post,
  currentUser,
  onClose,
  onCommentAdded,
  onCommentDeleted,
  onCommentLiked,
}) => {
  const [comments, setComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [commentLoading, setCommentLoading] = useState(false);

  const fetchComments = async () => {
    setLoading(true);
    setError(null);
    try {
      const userIdParam = currentUser ? `&user_id=${currentUser.uid}` : "";
      const response = await fetch(
        `${window.BASE_URL}/api/v1/posts/${post.id}/comments?${userIdParam}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch comments");
      }
      const result = await response.json();
      setComments(result.data.comments);
    } catch (err) {
      console.error("Error fetching comments:", err);
      setError(err.message || "Failed to load comments.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!currentUser || currentUser.isAnonymous) {
      alert("Please login to add comments.");
      return;
    }
    if (newCommentText.trim() === "") return;

    setCommentLoading(true);
    try {
      console.log("Current user before adding comment:", currentUser); // Add this line
      const formData = new FormData();
      formData.append("user_id", currentUser.uid);
      formData.append("text", newCommentText);

      const response = await fetch(
        `${window.BASE_URL}/api/v1/posts/${post.id}/comments`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to add comment");
      }

      setNewCommentText("");
      await fetchComments(); // Refresh comments
      onCommentAdded(); // Notify parent about new comment
    } catch (err) {
      console.error("Error adding comment:", err);
      alert(err.message || "Failed to add comment.");
    } finally {
      setCommentLoading(false);
    }
  };

  const handleToggleCommentLike = async (commentId) => {
    if (!currentUser || currentUser.isAnonymous) {
      alert("Please login to like comments.");
      return;
    }
    try {
      const response = await fetch(
        `${window.BASE_URL}/api/v1/comments/${commentId}/like`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: currentUser.uid }),
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to toggle comment like");
      }
      await fetchComments(); // Refresh comments
      onCommentLiked(); // Notify parent
    } catch (err) {
      console.error("Error toggling comment like:", err);
      alert(err.message || "Failed to toggle comment like.");
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!currentUser || currentUser.isAnonymous) {
      alert("Please login to delete comments.");
      return;
    }
    if (!window.confirm("Are you sure you want to delete this comment?")) {
      return;
    }

    try {
      const response = await fetch(
        `${window.BASE_URL}/api/v1/comments/${commentId}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: currentUser.uid }),
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete comment");
      }
      alert("Comment deleted successfully!");
      await fetchComments(); // Refresh comments
      onCommentDeleted(); // Notify parent
    } catch (err) {
      console.error("Error deleting comment:", err);
      alert(err.message || "Failed to delete comment.");
    }
  };

  useEffect(() => {
    fetchComments();
  }, [post.id, currentUser]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-midNavy/90 border border-glassBorder rounded-xl shadow-2xl w-full max-w-2xl h-full max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-glassBorder">
          <h2 className="text-xl font-bold text-gold">
            Comments on "
            {post.text
              ? post.text.substring(0, 30) +
                (post.text.length > 30 ? "..." : "")
              : "Post"}
            "
          </h2>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition-colors"
          >
            <XCircle size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading && (
            <div className="flex justify-center items-center py-8">
              <Loader2 size={24} className="animate-spin text-gold" />
              <span className="ml-3 text-gold">Loading Comments...</span>
            </div>
          )}

          {error && (
            <div className="bg-red-900/20 border border-red-500/30 text-red-400 p-3 rounded-lg flex items-center">
              <XCircle size={18} className="mr-2" /> {error}
            </div>
          )}

          {!loading && comments.length === 0 && (
            <p className="text-white/60 text-center py-8">
              No comments yet. Be the first to comment!
            </p>
          )}

          {comments.map((comment) => (
            <div
              key={comment.id}
              className="bg-deepNavy/50 border border-glassBorder p-3 rounded-lg"
            >
              <div className="flex items-center mb-2">
                <div className="w-8 h-8 rounded-full bg-deepNavy flex items-center justify-center text-white font-bold text-xs mr-2">
                  {comment.author.username
                    ? comment.author.username[0].toUpperCase()
                    : "?"}
                </div>
                <div>
                  <p className="font-bold text-white text-sm">
                    {comment.author.name || comment.author.username}
                  </p>
                  <p className="text-xs text-white/50">
                    {formatDistanceToNow(new Date(comment.createdAt), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
                {currentUser && currentUser.uid === comment.author.id && (
                  <div className="ml-auto">
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="text-red-400 hover:text-red-300 transition-colors text-xs"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
              <p className="text-white/80 text-sm leading-relaxed">
                {comment.text}
              </p>
              <div className="flex items-center mt-2 text-xs">
                <button
                  className={`flex items-center gap-1 ${
                    comment.isLiked
                      ? "text-gold"
                      : "text-white/60 hover:text-white"
                  }`}
                  onClick={() => handleToggleCommentLike(comment.id)}
                >
                  <Heart
                    size={14}
                    fill={comment.isLiked ? AppColors.gold : "none"}
                  />
                  {comment.likesCount}
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleAddComment}
          className="p-4 border-t border-glassBorder flex items-center space-x-3"
        >
          <textarea
            className="flex-1 p-2 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gold border border-white/10 text-sm"
            placeholder="Add a comment..."
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            rows="1"
            disabled={commentLoading}
          ></textarea>
          <button
            type="submit"
            className="bg-gold text-deepNavy font-bold py-2 px-4 rounded-lg hover:bg-opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
            disabled={commentLoading}
          >
            {commentLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}{" "}
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export const CommunityPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [selectedPostForComments, setSelectedPostForComments] = useState(null);
  const { user, login } = useAuth(); // Get user from AuthContext
  const navigate = useNavigate();

  const fetchPosts = async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const userIdParam = user ? `&user_id=${user.uid}` : "";
      const response = await fetch(
        `${window.BASE_URL}/api/v1/posts?page=${page}&limit=20${userIdParam}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch posts");
      }
      const result = await response.json();
      setPosts(result.data.posts);
      setTotalPages(result.data.totalPages);
      setCurrentPage(result.data.page);
    } catch (err) {
      console.error("Error fetching posts:", err);
      setError(err.message || "Failed to load posts.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async () => {
    // After successful post creation, refetch posts
    await fetchPosts();
  };

  const handleLoginRequired = () => {
    navigate("/login");
  };

  const handleToggleLike = async (postId) => {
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
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to toggle like");
      }
      // Optimistically update UI or refetch posts
      await fetchPosts(currentPage); // Refetch current page to get updated likes
    } catch (err) {
      console.error("Error toggling like:", err);
      alert(err.message || "Failed to toggle like.");
    }
  };

  const handleReshare = (postId) => {
    if (!user || user.isAnonymous) {
      handleLoginRequired();
      return;
    }
    // TODO: Implement reshare dialog/modal
    alert(`Resharing post ${postId} - functionality coming soon!`);
  };

  const handleComment = (post) => {
    setSelectedPostForComments(post);
    setShowCommentsModal(true);
  };

  const handleEditPost = (post) => {
    if (!user || user.uid !== post.author.id) {
      alert("You can only edit your own posts.");
      return;
    }
    // TODO: Implement edit post dialog
    alert(`Editing post ${post.id} - functionality coming soon!`);
  };

  const handleDeletePost = async (postId) => {
    if (!user || user.isAnonymous) {
      handleLoginRequired();
      return;
    }
    // Confirmation dialog
    if (
      !window.confirm(
        "Are you sure you want to delete this post? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `${window.BASE_URL}/api/v1/posts/${postId}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: user.uid }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete post");
      }

      alert("Post deleted successfully!");
      await fetchPosts(currentPage); // Refetch posts
    } catch (err) {
      console.error("Error deleting post:", err);
      alert(err.message || "Failed to delete post.");
    }
  };

  const handleCommentAdded = async () => {
    // Refresh posts to update comment count
    await fetchPosts(currentPage);
  };

  const handleCommentDeleted = async () => {
    // Refresh posts to update comment count
    await fetchPosts(currentPage);
  };

  const handleCommentLiked = async () => {
    // Refresh posts to update comment count
    await fetchPosts(currentPage);
  };

  useEffect(() => {
    fetchPosts();
  }, [user]); // Refetch posts when user changes (for like status)

  return (
    <div className="min-h-screen bg-deepNavy text-white p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-serif font-bold text-gold mb-6 flex items-center">
          <Users size={28} className="mr-3 opacity-70" /> Cosmic Community
        </h1>

        <PostCreationWidget
          user={user}
          onSubmit={handleCreatePost}
          onLoginRequired={handleLoginRequired}
        />

        {loading && (
          <div className="flex justify-center items-center py-8">
            <Loader2 size={32} className="animate-spin text-gold" />
            <span className="ml-3 text-gold">Loading Posts...</span>
          </div>
        )}

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-400 p-4 rounded-lg flex items-center mt-4">
            <XCircle size={20} className="mr-2" /> {error}
          </div>
        )}

        <div className="mt-8 space-y-6">
          {posts.map((post) => (
            <div
              key={post.id}
              className="bg-midNavy/40 border border-glassBorder p-5 rounded-xl shadow-lg"
            >
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 rounded-full bg-deepNavy flex items-center justify-center text-white font-bold text-sm mr-3">
                  {post.author.username
                    ? post.author.username[0].toUpperCase()
                    : "?"}
                </div>
                <div>
                  <p className="font-bold text-white">
                    {post.author.name || post.author.username}
                  </p>
                  <p className="text-xs text-gold">
                    {post.author.role || "Member"}
                  </p>
                </div>
                {post.isReshare && (
                  <span className="ml-auto text-cyan text-xs flex items-center">
                    <Share2 size={14} className="mr-1" /> Reshared
                  </span>
                )}
                {user && user.uid === post.author.id && (
                  <div className="ml-auto relative group">
                    <MoreVertical
                      size={20}
                      className="text-white/60 cursor-pointer hover:text-white"
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-deepNavy border border-glassBorder rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto">
                      <button
                        className="flex items-center gap-2 w-full text-left px-4 py-2 text-white/80 hover:bg-white/10"
                        onClick={() => handleEditPost(post)}
                      >
                        <Edit size={16} /> Edit Post
                      </button>
                      <button
                        className="flex items-center gap-2 w-full text-left px-4 py-2 text-red-400 hover:bg-white/10"
                        onClick={() => handleDeletePost(post.id)}
                      >
                        <Trash2 size={16} /> Delete Post
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {post.reshareText && (
                <p className="text-white/90 text-sm mb-3 leading-relaxed">
                  {post.reshareText}
                </p>
              )}

              {post.originalPost && (
                <div className="bg-deepNavy/50 border border-glassBorder p-3 rounded-lg mb-3">
                  <div className="flex items-center text-white/80 text-xs mb-2">
                    <Info size={14} className="mr-1" /> Original Post
                  </div>
                  <p className="text-white/70 text-sm line-clamp-2">
                    {post.originalPost.text}
                  </p>
                  <MediaDisplay
                    media={post.originalPost.files}
                    isCompact={true}
                  />
                </div>
              )}

              {post.text && (
                <p className="text-white/80 text-sm mb-3 leading-relaxed">
                  {post.text}
                </p>
              )}

              <MediaDisplay media={post.files} />

              <div className="border-t border-glassBorder pt-3 mt-3 flex justify-around items-center text-sm">
                <button
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                    post.isLiked
                      ? "text-gold bg-gold/10"
                      : "text-white/60 hover:bg-white/5"
                  }`}
                  onClick={() => handleToggleLike(post.id)}
                >
                  <Heart
                    size={18}
                    fill={post.isLiked ? AppColors.gold : "none"}
                  />
                  {post.likesCount}
                </button>
                <button
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-white/60 hover:bg-white/5 transition-colors"
                  onClick={() => handleComment(post)}
                >
                  <MessageSquare size={18} />
                  {post.commentsCount}
                </button>
                <button
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-white/60 hover:bg-white/5 transition-colors"
                  onClick={() => handleReshare(post.id)}
                >
                  <Share2 size={18} />
                  Share
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center mt-8 space-x-4">
            <button
              onClick={() => fetchPosts(currentPage - 1)}
              disabled={currentPage === 1 || loading}
              className="px-4 py-2 bg-gold text-deepNavy rounded-lg disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-white">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => fetchPosts(currentPage + 1)}
              disabled={currentPage === totalPages || loading}
              className="px-4 py-2 bg-gold text-deepNavy rounded-lg disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}

        {showCommentsModal && selectedPostForComments && (
          <CommentsModal
            post={selectedPostForComments}
            currentUser={user}
            onClose={() => setShowCommentsModal(false)}
            onCommentAdded={handleCommentAdded}
            onCommentDeleted={handleCommentDeleted}
            onCommentLiked={handleCommentLiked}
          />
        )}
      </div>
    </div>
  );
};

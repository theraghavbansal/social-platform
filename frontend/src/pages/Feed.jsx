
import { useEffect, useState } from "react";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import CreatePost from "../components/CreatePost";

function Feed() {
  const { user, logout } = useAuth();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/posts");
      setPosts(response.data.posts);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load posts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handlePostCreated = (newPost) => {
    setPosts((previousPosts) => [newPost, ...previousPosts]);
  };

  const handleLike = async (postId) => {
    try {
      const response = await API.post(`/posts/${postId}/like`);

      setPosts((previousPosts) =>
        previousPosts.map((post) =>
          post._id === postId
            ? {
                ...post,
                likes: response.data.isLiked
                  ? [
                      ...(post.likes || []),
                      { user: user.id, username: user.username },
                    ]
                  : (post.likes || []).filter(
                      (like) =>
                        (like.user?._id || like.user)?.toString() !==
                        user.id.toString()
                    ),
              }
            : post
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update like.");
    }
  };

  const handleComment = async (postId, text) => {
    if (!text.trim()) return;

    try {
      const response = await API.post(`/posts/${postId}/comments`, {
        text,
      });

      setPosts((previousPosts) =>
        previousPosts.map((post) =>
          post._id === postId
            ? {
                ...post,
                comments: [
                  ...(post.comments || []),
                  response.data.comment,
                ],
              }
            : post
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Unable to add comment.");
      throw err;
    }
  };

  return (
    <div className="feed-page">
      <nav className="navbar">
        <h2>SocialApp</h2>

        <div>
          <span>Welcome, {user.username}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </nav>

      <main className="feed-container">
        <h1>Explore Feed</h1>
        <p className="feed-subtitle">
          See what's happening in your community.
        </p>

        <CreatePost onPostCreated={handlePostCreated} />

        {loading && <p>Loading posts...</p>}
        {error && <p className="error-message">{error}</p>}

        {!loading && !error && posts.length === 0 && (
          <p>No posts yet. Be the first to share something!</p>
        )}

        <div className="posts-list">
          {posts.map((post) => {
            const isLiked = post.likes?.some(
              (like) =>
                (like.user?._id || like.user)?.toString() ===
                user.id.toString()
            );

            return (
              <article className="post-card" key={post._id}>
                <div className="post-author">
                  <strong>{post.user?.username || "Unknown user"}</strong>
                  <small>
                    {new Date(post.createdAt).toLocaleString()}
                  </small>
                </div>

                {post.text && <p className="post-text">{post.text}</p>}

                {post.image && (
                  <img
                    className="post-image"
                    src={post.image}
                    alt="Post"
                  />
                )}

                <div className="post-stats">
                  <span>{post.likes?.length || 0} Likes</span>
                  <span>{post.comments?.length || 0} Comments</span>
                </div>

                <div className="post-actions">
                  <button onClick={() => handleLike(post._id)}>
                    {isLiked ? "Unlike" : "Like"}
                  </button>
                </div>

                <CommentSection
                  post={post}
                  onComment={handleComment}
                />
              </article>
            );
          })}
        </div>

        <button onClick={fetchPosts} disabled={loading}>
          Refresh Feed
        </button>
      </main>
    </div>
  );
}

function CommentSection({ post, onComment }) {
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submitComment = async (e) => {
    e.preventDefault();

    if (!text.trim() || submitting) return;

    try {
      setSubmitting(true);
      await onComment(post._id, text);
      setText("");
    } catch {
      // Parent handles the error.
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="comments-section">
      <h4>Comments</h4>

      {post.comments?.map((comment, index) => (
        <div className="comment" key={comment._id || index}>
          <strong>{comment.username}</strong>
          <p>{comment.text}</p>
        </div>
      ))}

      <form onSubmit={submitComment} className="comment-form">
        <input
          type="text"
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
        />

        <button type="submit" disabled={submitting || !text.trim()}>
          {submitting ? "Sending..." : "Comment"}
        </button>
      </form>
    </div>
  );
}

export default Feed;

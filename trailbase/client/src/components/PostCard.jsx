import React, { useState } from "react";

export default function PostCard({ post, currentUser }) {
  const [likes, setLikes] = useState(post.likeCount);
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);

  const handleLike = async () => {
    const previousState = isLiked;
    setIsLiked(!isLiked);
    setLikes((prev) => (isLiked ? prev - 1 : prev + 1));

    try {
      const endpoint = isLiked
        ? "/api/interactions/unlike"
        : "/api/interactions/like";
      await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: currentUser.email, postID: post.postID }),
      });
    } catch (err) {
      setIsLiked(previousState);
      setLikes((prev) => (previousState ? prev + 1 : prev - 1));
      console.error(err);
    }
  };

  const toggleComments = async () => {
    if (!showComments && comments.length === 0) {
      setLoadingComments(true);
      try {
        const res = await fetch(`/api/interactions/comments/${post.postID}`);
        const data = await res.json();
        setComments(data.comments || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingComments(false);
      }
    }
    setShowComments(!showComments);
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await fetch("/api/interactions/comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: currentUser.email,
          postID: post.postID,
          content: newComment,
        }),
      });

      if (res.ok) {
        setComments([
          ...comments,
          {
            username: currentUser.username,
            content: newComment,
            pfpURL: currentUser.pfpURL,
          },
        ]);
        setNewComment("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <img
            src={
              post.pfpURL ||
              "https://upload.wikimedia.org/wikipedia/commons/a/ac/Default_pfp.jpg"
            }
            alt="avatar"
            className="w-10 h-10 rounded-full object-cover border border-gray-200"
          />
          <div>
            <h3 className="font-bold text-gray-900">{post.username}</h3>
            <p className="text-xs text-gray-500">
              hiked
              <span className="text-emerald-600 font-semibold">
                {post.trailName}
              </span>
              on {post.hikeDate}
            </p>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <h4 className="text-lg font-semibold mb-2">{post.title}</h4>
        <p className="text-gray-700 leading-relaxed">{post.content}</p>
      </div>

      <div className="flex items-center space-x-6 border-t border-gray-100 pt-3">
        <button
          onClick={handleLike}
          className={`flex items-center space-x-2 transition ${
            isLiked ? "text-red-500" : "text-gray-500 hover:text-red-500"
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-6 w-6 ${isLiked ? "fill-current" : "none"}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
          <span className="font-medium">{likes}</span>
        </button>

        <button
          onClick={toggleComments}
          className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 transition"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span className="font-medium">Comments</span>
        </button>
      </div>

      {showComments && (
        <div className="mt-4 bg-gray-50 p-4 rounded-lg">
          {loadingComments ? (
            <p className="text-sm text-gray-500">Loading comments...</p>
          ) : (
            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
              {comments.length === 0 && (
                <p className="text-sm text-gray-400 italic">No comments yet.</p>
              )}
              {comments.map((c, idx) => (
                <div key={idx} className="flex space-x-2">
                  <span className="font-bold text-sm text-gray-800">
                    {c.username}:
                  </span>
                  <span className="text-sm text-gray-700">{c.content}</span>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={submitComment} className="flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 text-sm p-2 border border-gray-300 rounded focus:border-emerald-500 outline-none"
            />
            <button
              type="submit"
              className="text-sm bg-emerald-600 text-white px-3 py-1 rounded hover:bg-emerald-700"
            >
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

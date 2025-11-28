import React, { useEffect, useState } from "react";
import PostCard from "../components/PostCard";

export default function Feed({ userData }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userData?.email) return;

    async function fetchGlobalFeed() {
      try {
        const res = await fetch(`/api/feed/global?email=${userData.email}`);
        const data = await res.json();
        setPosts(data.posts || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchGlobalFeed();
  }, [userData]);

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-emerald-900 mb-2">
        Community Feed
      </h1>
      <p className="text-gray-500 mb-8">See where others are exploring.</p>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-40 bg-gray-100 rounded-xl animate-pulse"
            ></div>
          ))}
        </div>
      ) : (
        posts.map((post) => (
          <PostCard key={post.postID} post={post} currentUser={userData} />
        ))
      )}

      {!loading && posts.length === 0 && (
        <div className="text-center text-gray-500 mt-10">
          No posts found. Be the first to post!
        </div>
      )}
    </div>
  );
}

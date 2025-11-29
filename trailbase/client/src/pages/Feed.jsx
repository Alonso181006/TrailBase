import React, { useEffect, useState } from "react";
import PostCard from "../components/PostCard";
import Leaderboard from "../components/Leaderboard";
import { useNotification } from "../components/NotificationContext";

export default function Feed({ userData }) {
  const { notify } = useNotification();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userData?.email) return;

    async function fetchGlobalFeed() {
      try {
        const res = await fetch(`/api/feed/global?email=${userData.email}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to fetch feed");
        }

        setPosts(data.posts || []);
      } catch (err) {
        console.error(err);
        notify("error", "Failed to load community feed.");
      } finally {
        setLoading(false);
      }
    }
    fetchGlobalFeed();
  }, [userData, notify]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-emerald-900 mb-2">
          Community Feed
        </h1>
        <p className="text-gray-500">See where others are exploring.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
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
            <div className="text-center text-gray-500 mt-10 p-10 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              No posts found. Be the first to post!
            </div>
          )}
        </div>

        <div className="hidden lg:block lg:col-span-1">
          <div className="sticky top-12">
            <Leaderboard />
          </div>
        </div>
      </div>
    </div>
  );
}

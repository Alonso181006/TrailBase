import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PostCard from "../components/PostCard";
import { useNotification } from "../components/NotificationContext";

export default function Dashboard({ userData }) {
  const { notify } = useNotification();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userData?.email) return;
    async function fetchMyPosts() {
      try {
        const res = await fetch(`/api/feed/dashboard?email=${userData.email}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to fetch posts");
        }
        setPosts(data.posts || []);
      } catch (err) {
        console.error(err);
        notify("error", "Failed to load your dashboard.");
      } finally {
        setLoading(false);
      }
    }
    fetchMyPosts();
  }, [userData, notify]);

  const removePostFromView = (deletedID) => {
    setPosts(posts.filter((p) => p.postID !== deletedID));
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-emerald-900">My Dashboard</h1>
          <p className="text-gray-500">Your personal hike log</p>
        </div>
        <Link
          to="/post"
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-emerald-700"
        >
          + Log New Hike
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-500">
          Loading your adventures...
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
          <p className="text-gray-500 mb-4">
            You haven't logged any hikes yet.
          </p>
          <Link
            to="/post"
            className="text-emerald-600 font-bold hover:underline"
          >
            Get started now!
          </Link>
        </div>
      ) : (
        posts.map((post) => (
          <PostCard
            key={post.postID}
            post={post}
            currentUser={userData}
            onDelete={removePostFromView}
          />
        ))
      )}
    </div>
  );
}

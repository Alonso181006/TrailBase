
import React, { useState } from "react";

export default function PowerUsers() {
  // state management
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [minPosts, setMinPosts] = useState("");
  const [mode, setMode] = useState("aboveAvg");
  const [showAllWithCounts, setShowAllWithCounts] = useState(false);

    // search for power users based on selected mode
    async function onSubmit(e) {
      e?.preventDefault();
      setError(null);
      setLoading(true);
      setShowAllWithCounts(false);

      try {
        // build request body based on mode user chooses
        // one is required and the other is just optional but useful. 
        const body = mode === "minPosts" && minPosts !== ""
          ? { minPosts: Number(minPosts) }
          : {};
        const res = await fetch("/api/users/power-users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Request failed");
          setUsers([]);
          setLoading(false);
          return;
        }

        setUsers(data.users || []);
      } catch (err) {
        setError(String(err));
        setUsers([]);
      } finally {
        setLoading(false);
      }
    }

    async function fetchAllUsersWithCounts() {
      setError(null);
      setLoading(true);
      setShowAllWithCounts(true);
      try {
        const res = await fetch('/api/users/all-with-post-counts');
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Failed to load users');
          setUsers([]);
          return;
        }
        setUsers(data.users || []);
      } catch (err) {
        setError(String(err));
        setUsers([]);
      } finally {
        setLoading(false);
      }
    }

    return (
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-4">Power Users</h2>
        <p className="text-gray-600 mb-4">
          Find users above average post count or set a custom minimum
        </p>

        <form onSubmit={onSubmit} className="mb-4 space-y-3">
          {/* search mode selection */}
          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <input
                type="radio"
                id="aboveAvg"
                name="mode"
                value="aboveAvg"
                checked={mode === "aboveAvg"}
                onChange={() => setMode("aboveAvg")}
              />
              <label htmlFor="aboveAvg">above average</label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="radio"
                id="minPosts"
                name="mode"
                value="minPosts"
                checked={mode === "minPosts"}
                onChange={() => setMode("minPosts")}
              />
              <label htmlFor="minPosts">minimum:</label>
              <input
                type="number"
                min="1"
                className="border rounded px-2 py-1 w-20"
                value={minPosts}
                onChange={e => setMinPosts(e.target.value)}
                disabled={mode !== "minPosts"}
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? "Loading..." : "Display Power Users"}
          </button>
        </form>

        <button
          onClick={fetchAllUsersWithCounts}
          disabled={loading}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 mb-6"
        >
          {loading ? "Loading..." : "Show All Users with Post Counts"}
        </button>

        {error && <div className="text-red-600 mb-4">{error}</div>}

        {users.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3">
              {showAllWithCounts ? "All Users" : `Results (${users.length})`}
            </h3>
            <table className="w-full border-collapse border border-gray-300">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border border-gray-300 px-3 py-2 text-left">Email</th>
                  <th className="border border-gray-300 px-3 py-2 text-left">Username</th>
                  <th className="border border-gray-300 px-3 py-2 text-center">Posts</th>
                </tr>
              </thead>
              <tbody>
                {/* display each user */}
                {users.map((user, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="border border-gray-300 px-3 py-2">
                      {user.email || user.EMAIL || user[0]}
                    </td>
                    <td className="border border-gray-300 px-3 py-2">
                      {user.username || user.USERNAME || user[1]}
                    </td>
                    <td className="border border-gray-300 px-3 py-2 text-center font-semibold">
                      {user.postCount || user.POSTCOUNT || user[2]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {users.length === 0 && !error && !loading && (
          <p className="text-gray-500">click a button to see results</p>
        )}
      </div>
    );
  }

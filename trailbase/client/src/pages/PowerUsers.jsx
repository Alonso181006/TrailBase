
import React, { useState } from "react";

export default function PowerUsers() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [minPosts, setMinPosts] = useState("");
  const [mode, setMode] = useState("aboveAvg"); // "aboveAvg" or "minPosts"
  const [showAllWithCounts, setShowAllWithCounts] = useState(false);

    async function onSubmit(e) {
      e && e.preventDefault();
      setError(null);
      setLoading(true);
      setShowAllWithCounts(false);

      try {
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

        setUsers((data && data.users) || data || []);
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
          <b>Nested aggregation:</b> Find users who have created an <b>above-average</b> number of posts.<br/>
          You can also set a custom minimum post count, or view all users with their post counts.
        </p>

        <form onSubmit={onSubmit} className="mb-4 flex flex-col sm:flex-row items-center gap-4">
          <div className="flex items-center gap-2">
            <input
              type="radio"
              id="aboveAvg"
              name="mode"
              value="aboveAvg"
              checked={mode === "aboveAvg"}
              onChange={() => setMode("aboveAvg")}
            />
            <label htmlFor="aboveAvg">Above-average post count</label>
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
            <label htmlFor="minPosts">Minimum post count:</label>
            <input
              type="number"
              min="1"
              className="border rounded px-2 py-1 w-20"
              value={minPosts}
              onChange={e => setMinPosts(e.target.value)}
              disabled={mode !== "minPosts"}
            />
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
              {showAllWithCounts
                ? `All Users (with Post Counts)`
                : `Results (${users.length} user${users.length !== 1 ? "s" : ""})`}
            </h3>
            <table className="w-full border-collapse border border-gray-300">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border border-gray-300 px-3 py-2 text-left">Email</th>
                  <th className="border border-gray-300 px-3 py-2 text-left">Username</th>
                  <th className="border border-gray-300 px-3 py-2 text-center">Post Count</th>
                </tr>
              </thead>
              <tbody>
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
          <p className="text-gray-500">Click a button to display results.</p>
        )}
      </div>
    );
  }

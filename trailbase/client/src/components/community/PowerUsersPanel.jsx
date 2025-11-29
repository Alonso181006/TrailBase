import React, { useState } from "react";
import { useNotification } from "../NotificationContext";

export default function PowerUsersPanel() {
  const { notify } = useNotification();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [minPosts, setMinPosts] = useState("");
  const [mode, setMode] = useState("aboveAvg");
  const [viewMode, setViewMode] = useState("idle");

  async function onSubmit(e) {
    e?.preventDefault();
    setLoading(true);

    try {
      const body =
        mode === "minPosts" && minPosts !== ""
          ? { minPosts: Number(minPosts) }
          : {};

      const res = await fetch("/api/users/power-users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");

      setUsers(data.users || []);
      setViewMode("search");
      notify("success", "Power users loaded!");
    } catch (err) {
      console.error(err);
      notify("error", String(err));
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  async function fetchAllUsersWithCounts() {
    setLoading(true);
    try {
      const res = await fetch("/api/users/all-with-post-counts");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load users");
      setUsers(data.users || []);
      setViewMode("all");
      notify("success", "Displaying all users!");
    } catch (err) {
      console.error(err);
      notify("error", String(err));
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Power Users</h2>
          <p className="text-sm text-gray-500">
            Identify the most active members of the community.
          </p>
        </div>
        <button
          onClick={fetchAllUsersWithCounts}
          className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition"
        >
          Show All Users
        </button>
      </div>

      <form
        onSubmit={onSubmit}
        className="bg-gray-50 p-4 rounded-lg border border-gray-100 mb-6"
      >
        <div className="flex flex-col md:flex-row gap-6 items-center">
          <label
            className={`flex items-center gap-3 cursor-pointer p-3 rounded-lg border w-full md:w-auto transition ${
              mode === "aboveAvg"
                ? "bg-white border-emerald-500 shadow-sm"
                : "border-transparent"
            }`}
          >
            <input
              type="radio"
              name="mode"
              checked={mode === "aboveAvg"}
              onChange={() => setMode("aboveAvg")}
              className="text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-sm font-medium text-gray-700">
              Above Average
            </span>
          </label>

          <label
            className={`flex items-center gap-3 cursor-pointer p-3 rounded-lg border w-full md:w-auto transition ${
              mode === "minPosts"
                ? "bg-white border-emerald-500 shadow-sm"
                : "border-transparent"
            }`}
          >
            <input
              type="radio"
              name="mode"
              checked={mode === "minPosts"}
              onChange={() => setMode("minPosts")}
              className="text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-sm font-medium text-gray-700">
              Minimum Posts:
            </span>
            <input
              type="number"
              min="1"
              value={minPosts}
              onChange={(e) => setMinPosts(e.target.value)}
              disabled={mode !== "minPosts"}
              placeholder="0"
              className="w-20 p-1 rounded border border-gray-300 text-sm"
            />
          </label>

          <div className="flex-grow"></div>

          <button
            type="submit"
            disabled={loading}
            className="w-full md:w-auto bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-emerald-700 transition disabled:opacity-50"
          >
            {loading ? "Loading..." : "Find Users"}
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-lg border border-gray-200">
        <table className="w-full text-left text-sm text-gray-600">
          <thead className="bg-gray-50 text-xs uppercase font-medium text-gray-500">
            <tr>
              <th className="px-6 py-3">Username</th>
              <th className="px-6 py-3">Email</th>
              <th className="px-6 py-3 text-center">Posts Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.length > 0 ? (
              users.map((user, i) => (
                <tr key={i} className="hover:bg-emerald-50 transition">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {user.username || user.USERNAME || user[1]}
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {user.email || user.EMAIL || user[0]}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {user.postCount || user.POSTCOUNT || user[2]}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="3"
                  className="px-6 py-12 text-center text-gray-400"
                >
                  {viewMode === "idle"
                    ? "Select a criteria above to see the leaderboard."
                    : "No users found matching criteria."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

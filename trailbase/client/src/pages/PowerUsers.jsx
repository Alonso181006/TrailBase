import React, { useState } from "react";

export default function PowerUsers() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e && e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/users/power-users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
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

  async function fetchAllUsers() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/users/all');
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
        View users who have created an above-average number of posts.
      </p>

      <button
        onClick={onSubmit}
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 mb-6"
      >
        {loading ? "Loading..." : "Display Power Users"}
      </button>
      <button
        onClick={fetchAllUsers}
        disabled={loading}
        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 mb-6 ml-3"
      >
        {loading ? "Loading..." : "Load All Users"}
      </button>

      {error && <div className="text-red-600 mb-4">{error}</div>}

      {users.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Results ({users.length} power users)</h3>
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
        <p className="text-gray-500">Click the button to display power users.</p>
      )}
    </div>
  );
}

import React, { useState, useEffect } from "react";

export default function CompletionistsPanel() {
  const [completionists, setCompletionists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function loadCompletionists() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/trails/completionists");
      const data = await res.json();
      if (!res.ok) throw new Error("Failed to fetch completionists");
      setCompletionists(data.rows || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load list.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCompletionists();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            Trail Completionists
          </h2>
          <p className="text-sm text-gray-500">
            Completionist: Someone who has conquered every scenic trail.
          </p>
        </div>
        <button
          onClick={loadCompletionists}
          className="text-sm text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 px-3 py-1 rounded transition font-medium"
        >
          {loading ? "Refreshing..." : "Refresh List ↻"}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      {completionists.length === 0 && !loading && !error ? (
        <div className="text-center py-12 text-gray-400">
          No completionists found. Be the first to hike every scenic trail!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {completionists.map((user, idx) => (
            <div
              key={idx}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-3 hover:shadow-md hover:border-emerald-200 transition"
            >
              <div className="h-10 w-10 flex-shrink-0 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-600 shadow-sm border border-yellow-200">
                ★
              </div>
              <div className="overflow-hidden">
                <p className="font-semibold text-gray-900 text-sm truncate">
                  {user.USERNAME || user.username || user[2]}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user.EMAIL || user.email || user[0]}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

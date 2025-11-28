import React, { useState } from "react";

export default function PopularTrails() {
  // state for search
  const [minCount, setMinCount] = useState("");
  const [trails, setTrails] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showAllWithCounts, setShowAllWithCounts] = useState(false);

  // handle search form submission
  async function onSubmit(e) {
    e && e.preventDefault();
    setError(null);
    setLoading(true);

    // validate input
    if (minCount === "" || isNaN(minCount) || Number(minCount) < 0) {
      setError("Please enter a valid minimum hike count");
      setLoading(false);
      return;
    }

    // fetch popular trails from api
    try {
      const res = await fetch("/api/trails/popular", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ minCount: Number(minCount) }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        console.error('popular POST failed', data);
        setError((data && data.error) || "Request failed");
        setTrails([]);
        setLoading(false);
        return;
      }

      // update trails
      const rows = Array.isArray(data.trails) ? data.trails : [];
      setTrails(rows);
      setShowAllWithCounts(false);
    } catch (err) {
      setError(String(err));
      setTrails([]);
    } finally {
      setLoading(false);
    }
  }

  // get all trails with counts
  async function fetchAllWithCounts() {
    setError(null);
    setLoading(true);
    setShowAllWithCounts(true);
    try {
      const res = await fetch('/api/trails/all-with-hike-counts');
      const data = await res.json();
      if (!res.ok) {
        console.error('GET all-with-hike-counts failed', data);
        setError(data.error || 'Failed to load trails');
        setTrails([]);
        return;
      }
      const rows = Array.isArray(data.trails) ? data.trails : [];
      setTrails(rows);
    } catch (err) {
      setError(String(err));
      setTrails([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Popular Trails</h2>
      <p className="text-gray-600 mb-4">Find trails with a minimum number of hikes.</p>

      <form onSubmit={onSubmit} className="space-y-3 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">Minimum Hike Count</label>
          <input
            type="number"
            value={minCount}
            onChange={(e) => setMinCount(e.target.value)}
            placeholder="e.g., 5"
            className="border border-gray-300 p-2 w-full rounded"
            min="0"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? "Loading..." : "Display Popular Trails"}
        </button>
      </form>

      <button
        onClick={fetchAllWithCounts}
        disabled={loading}
        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 mb-6"
      >
        {loading ? "Loading..." : "Show All Trails with Hike Counts"}
      </button>

      {error && <div className="text-red-600 mb-4">{error}</div>}

      {trails.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">
            {showAllWithCounts ? `All Trails (with Hike Counts)` : `Results (${trails.length} trails)`}
          </h3>
          <table className="w-full border-collapse border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="border border-gray-300 px-3 py-2 text-left">Trail Name</th>
                <th className="border border-gray-300 px-3 py-2 text-left">Location</th>
                <th className="border border-gray-300 px-3 py-2 text-center">Hike Count</th>
              </tr>
            </thead>
            <tbody>
              {/* display each trail */}
              {trails.map((trail, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="border border-gray-300 px-3 py-2">
                    {trail.name || trail.NAME || trail[0]}
                  </td>
                  <td className="border border-gray-300 px-3 py-2">
                    {trail.location || trail.LOCATION || trail[1]}
                  </td>
                  <td className="border border-gray-300 px-3 py-2 text-center font-semibold">
                    {trail.hikeCount || trail.HIKECOUNT || trail[2]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {trails.length === 0 && !error && !loading && (
        <p className="text-gray-500">
          {showAllWithCounts ? 'No trails found.' : 'Enter a minimum count and click the button to see results.'}
        </p>
      )}
    </div>
  );
}

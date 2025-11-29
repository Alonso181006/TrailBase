import React, { useState } from "react";
import { useNotification } from "../NotificationContext";

export default function TrendingTrailsPanel() {
  const { notify } = useNotification();

  const [minCount, setMinCount] = useState("");
  const [trails, setTrails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState("idle");

  async function onSubmit(e) {
    e?.preventDefault();
    setLoading(true);

    if (minCount === "" || isNaN(minCount) || Number(minCount) < 0) {
      notify("error", "Please enter a valid minimum hike count");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/trails/popular", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ minCount: Number(minCount) }),
      });

      const data = await res.json();
      if (!res.ok || !data.success)
        throw new Error(data.error || "Request failed");

      setTrails(Array.isArray(data.trails) ? data.trails : []);
      setViewMode("search");
      notify("success", "Displaying all popular trails!");
    } catch (err) {
      console.error(err);
      notify("error", String(err));
      setTrails([]);
    } finally {
      setLoading(false);
    }
  }

  async function fetchAllWithCounts() {
    setLoading(true);
    try {
      const res = await fetch("/api/trails/all-with-hike-counts");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load trails");

      setTrails(Array.isArray(data.trails) ? data.trails : []);
      setViewMode("all");
      notify("success", "Displaying all counts!");
    } catch (err) {
      console.error(err);
      notify("error", String(err));
      setTrails([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Trending Trails</h2>
          <p className="text-sm text-gray-500">
            Discover which trails are getting the most traffic.
          </p>
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <button
            onClick={fetchAllWithCounts}
            className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition"
          >
            Show All Counts
          </button>
        </div>
      </div>

      <form
        onSubmit={onSubmit}
        className="flex gap-2 items-end mb-6 bg-gray-50 p-4 rounded-lg border border-gray-100"
      >
        <div className="flex-1">
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
            Minimum Hikes
          </label>
          <input
            type="number"
            value={minCount}
            onChange={(e) => setMinCount(e.target.value)}
            placeholder="e.g. 5"
            className="block w-full p-2 rounded border border-gray-300 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
            min="0"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-emerald-700 transition disabled:opacity-50"
        >
          {loading ? "Searching..." : "Apply Filter"}
        </button>
      </form>

      <div className="overflow-hidden rounded-lg border border-gray-200">
        <table className="w-full text-left text-sm text-gray-600">
          <thead className="bg-gray-50 text-xs uppercase font-medium text-gray-500">
            <tr>
              <th className="px-6 py-3">Trail Name</th>
              <th className="px-6 py-3">Location</th>
              <th className="px-6 py-3 text-center">Total Hikes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {trails.length > 0 ? (
              trails.map((trail, i) => (
                <tr key={i} className="hover:bg-emerald-50 transition">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {trail.name || trail.NAME || trail[0]}
                  </td>
                  <td className="px-6 py-4">
                    {trail.location || trail.LOCATION || trail[1]}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                      {trail.hikeCount || trail.HIKECOUNT || trail[2]}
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
                    ? "Select 'Show All' or enter a minimum count to view data."
                    : "No trails found matching your criteria."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

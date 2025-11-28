import React, { useState } from "react";

export default function Hikes() {
  const [hikes, setHikes] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function fetchAll() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/hikes/all");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load hikes");
        setHikes([]);
        return;
      }
      setHikes(data.hikes || []);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">All Hikes</h2>
      <p className="text-gray-600 mb-4">
        Display all hikes stored in the database.
      </p>

      <button
        onClick={fetchAll}
        disabled={loading}
        className="bg-green-600 text-white px-4 py-2 rounded mb-6"
      >
        {loading ? "Loading..." : "Load all hikes"}
      </button>

      {error && <div className="text-red-600 mb-4">{error}</div>}

      {hikes.length > 0 ? (
        <div>
          <h3 className="text-lg font-semibold mb-3">
            Results ({hikes.length})
          </h3>
          <table className="w-full border-collapse border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-3 py-2 text-left">Hike ID</th>
                <th className="border px-3 py-2 text-left">Trail Name</th>
                <th className="border px-3 py-2 text-left">Location</th>
                <th className="border px-3 py-2 text-left">Start</th>
                <th className="border px-3 py-2 text-left">End</th>
                <th className="border px-3 py-2 text-right">Distance</th>
                <th className="border px-3 py-2 text-right">Elevation Gain</th>
              </tr>
            </thead>
            <tbody>
              {hikes.map((h, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="border px-3 py-2">
                    {h.hikeID || h.HIKEID || h[0]}
                  </td>
                  <td className="border px-3 py-2">
                    {h.name || h.NAME || h[5]}
                  </td>
                  <td className="border px-3 py-2">
                    {h.location || h.LOCATION || h[6]}
                  </td>
                  <td className="border px-3 py-2">
                    {h.startTime || h.STARTTIME || h[1]}
                  </td>
                  <td className="border px-3 py-2">
                    {h.endTime || h.ENDTIME || h[2]}
                  </td>
                  <td className="border px-3 py-2 text-right">
                    {h.distanceCovered || h.DISTANCECOVERED || h[3]}
                  </td>
                  <td className="border px-3 py-2 text-right">
                    {h.elevationGain || h.ELEVATIONGAIN || h[4]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-gray-500">
          No hikes loaded yet. Click the button to load hikes.
        </p>
      )}
    </div>
  );
}

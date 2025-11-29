import React, { useState } from "react";
import { useNotification } from "../components/NotificationContext";

export default function Hikes() {
  const { notify } = useNotification();
  const [hikes, setHikes] = useState([]);
  const [loading, setLoading] = useState(false);

  async function fetchAll() {
    setLoading(true);
    try {
      const res = await fetch("/api/hikes/all");
      const data = await res.json();

      if (!res.ok) {
        notify("error", data.error || "Failed to load hikes");
        setHikes([]);
        return;
      }

      setHikes(data.hikes || []);
      notify("success", "Hikes loaded successfully!");
    } catch (err) {
      console.error(err);
      notify("error", "Network error while fetching hikes");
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
        className="bg-green-600 text-white px-4 py-2 rounded mb-6 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {loading ? "Loading..." : "Load all hikes"}
      </button>

      {hikes.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold mb-3 px-1">
            Results ({hikes.length})
          </h3>
          <table className="w-full border-collapse border border-gray-300 text-sm">
            <thead className="bg-gray-100 text-gray-700">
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
                <tr key={i} className="hover:bg-gray-50 transition">
                  <td className="border px-3 py-2">
                    {h.hikeID || h.HIKEID || h[0]}
                  </td>
                  <td className="border px-3 py-2 font-medium text-emerald-700">
                    {h.name || h.NAME || h[5]}
                  </td>
                  <td className="border px-3 py-2">
                    {h.location || h.LOCATION || h[6]}
                  </td>
                  <td className="border px-3 py-2 text-gray-500">
                    {h.startTime || h.STARTTIME || h[1]}
                  </td>
                  <td className="border px-3 py-2 text-gray-500">
                    {h.endTime || h.ENDTIME || h[2]}
                  </td>
                  <td className="border px-3 py-2 text-right">
                    {h.distanceCovered || h.DISTANCECOVERED || h[3]} km
                  </td>
                  <td className="border px-3 py-2 text-right">
                    {h.elevationGain || h.ELEVATIONGAIN || h[4]} m
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !loading && (
          <div className="p-8 text-center text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            No hikes loaded yet. Click the button to load hikes.
          </div>
        )
      )}
    </div>
  );
}

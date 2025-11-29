import React, { useState } from "react";
import { useNotification } from "../NotificationContext";

export default function UsersByTrailPanel() {
  const { notify } = useNotification();

  const [trailName, setTrailName] = useState("");
  const [trailLocation, setTrailLocation] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e?.preventDefault();
    setLoading(true);

    if (!trailName || !trailLocation) {
      notify("error", "Please provide both trail name and location.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/hikes/users-by-trail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trailName, trailLocation }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");

      setUsers(data.users || []);
      notify("success", "Displaying users by trail.");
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
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">Who Hiked What?</h2>
        <p className="text-sm text-gray-500">
          Enter a trail name and location to find explorers.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="flex flex-col md:flex-row gap-4 items-end mb-8 bg-gray-50 p-4 rounded-lg border border-gray-100"
      >
        <div className="w-full md:w-1/3">
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
            Trail Name
          </label>
          <input
            value={trailName}
            onChange={(e) => setTrailName(e.target.value)}
            placeholder="e.g. Lost Lake"
            className="block w-full p-2.5 rounded border border-gray-300 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="w-full md:w-1/3">
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
            Location
          </label>
          <input
            value={trailLocation}
            onChange={(e) => setTrailLocation(e.target.value)}
            placeholder="e.g. Whistler, BC"
            className="block w-full p-2.5 rounded border border-gray-300 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full md:w-auto px-6 py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition disabled:opacity-50"
        >
          {loading ? "Searching..." : "Find Hikers"}
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.length > 0
          ? users.map((u, i) => {
              const userData =
                typeof u === "string"
                  ? { name: u }
                  : {
                      name: u[0] || u.USERNAME,
                      email: u[1] || u.EMAIL,
                      trail: u[2] || u.NAME,
                      location: u[3] || u.LOCATION,
                    };

              return (
                <div
                  key={i}
                  className="flex items-center space-x-3 p-3 rounded-lg border border-gray-100 hover:border-emerald-200 hover:bg-emerald-50 transition"
                >
                  <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xs">
                    {userData.name ? userData.name[0].toUpperCase() : "?"}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {userData.name}
                    </p>
                    {userData.email && (
                      <p className="text-xs text-gray-400 mb-1">
                        {userData.email}
                      </p>
                    )}
                    <p className="text-xs text-gray-500">
                      hiked{" "}
                      <span className="font-medium text-emerald-600">
                        {userData.trail}
                      </span>{" "}
                      in {userData.location}
                    </p>
                  </div>
                </div>
              );
            })
          : !loading && (
              <div className="col-span-full text-center py-10 text-gray-400">
                Results will appear here.
              </div>
            )}
      </div>
    </div>
  );
}

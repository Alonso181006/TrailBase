import React, { useState } from "react";

export default function UsersByTrail() {
  // form inputs
  const [trailName, setTrailName] = useState("");
  const [trailLocation, setTrailLocation] = useState("");
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);

  // fetch users who hiked a specific trail
  async function onSubmit(e) {
    e?.preventDefault();
    setError(null);
    if (!trailName || !trailLocation) {
      setError("need trail name and location");
      return;
    }

    try {
      const res = await fetch("/api/hikes/users-by-trail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trailName, trailLocation }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "request failed");
        return;
      }
      setUsers(data.users || []);
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Users By Trail</h2>
      <p className="text-gray-600 mb-4">find who hiked a specific trail</p>
      
      <form onSubmit={onSubmit} className="space-y-3 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">Trail Name</label>
          <input value={trailName} onChange={(e) => setTrailName(e.target.value)} placeholder="e.g., Lost Lake" className="border border-gray-300 p-2 w-full rounded" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Trail Location</label>
          <input value={trailLocation} onChange={(e) => setTrailLocation(e.target.value)} placeholder="e.g., BC" className="border border-gray-300 p-2 w-full rounded" />
        </div>

        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Get Users</button>
      </form>

      {error && <div className="text-red-600 mb-4">{error}</div>}

      {users.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Results ({users.length})</h3>
          <table className="w-full border-collapse border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="border border-gray-300 px-3 py-2 text-left">User</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="border border-gray-300 px-3 py-2">{typeof u === "string" ? u : u[0] || JSON.stringify(u)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {users.length === 0 && !error && (
        <p className="text-gray-500">enter trail details to see results</p>
      )}
    </div>
  );
}

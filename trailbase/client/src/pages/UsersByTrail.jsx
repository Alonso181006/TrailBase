import React, { useState } from "react";

export default function UsersByTrail() {
  const [trailName, setTrailName] = useState("");
  const [trailLocation, setTrailLocation] = useState("");
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);

  async function onSubmit(e) {
    e && e.preventDefault();
    setError(null);
    if (!trailName || !trailLocation) {
      setError("Trail name and location required");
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
        setError(data.error || "Request failed");
        return;
      }
      setUsers((data && data.users) || data || []);
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <div className="p-6">
      <h2 className="text-xl mb-4">Get Users By Trail - Hikes</h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="block text-sm">Trail Name</label>
          <input value={trailName} onChange={(e) => setTrailName(e.target.value)} className="border p-1 w-full" />
        </div>

        <div>
          <label className="block text-sm">Trail Location</label>
          <input value={trailLocation} onChange={(e) => setTrailLocation(e.target.value)} className="border p-1 w-full" />
        </div>

        <div>
          <button type="submit" className="bg-blue-600 text-white px-3 py-1 rounded">Get Users</button>
        </div>
      </form>

      {error && <div className="text-red-600 mt-3">{error}</div>}

      <h3 className="mt-6">Users</h3>
      <ul className="list-disc pl-6">
        {users.map((u, i) => (
          <li key={i}>{typeof u === "string" ? u : u[0] || JSON.stringify(u)}</li>
        ))}
      </ul>
    </div>
  );
}

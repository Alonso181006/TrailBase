import React, { useState, useEffect } from "react";

export default function TrailSearch() {
    const [name, setName] = useState("");
    const [location, setLocation] = useState("");
    const [difficulty, setDifficulty] = useState("");
    const [minLength, setMinLength] = useState("");
    const [connector, setConnector] = useState("AND");
    const [results, setResults] = useState([]);
    const [error, setError] = useState(null);
    const [completionists, setCompletionists] = useState([]);

    // load completionist hikers on mount
    async function loadCompletionists() {
        try {
            const res = await fetch("/api/trails/completionists");
            const data = await res.json();
            if (!res.ok) {
                console.error("Completionists fetch failed");
                return;
            }
            setCompletionists(data.rows);
        } catch (err) {
            console.error("error loading completionists", err);
        }
    }

    useEffect(() => {
        loadCompletionists();
    }, []);

    function buildFilters() {
        const filters = [];

        // The server's trailService expects attribute names like `t.name`, `t.length_km`, `d.difficulty_name`.
        // Build filters using friendly attribute names the server maps to real columns
        if (name.trim()) {
            filters.push({ attribute: "name", operator: "LIKE", value: `%${name.trim()}%`, logic: "AND" });
        }

        if (location.trim()) {
            filters.push({ attribute: "location", operator: "LIKE", value: `%${location.trim()}%`, logic: filters.length === 0 ? "AND" : connector });
        }

        if (difficulty) {
            filters.push({ attribute: "difficulty", operator: "=", value: difficulty, logic: filters.length === 0 ? "AND" : connector });
        }

        if (minLength) {
            filters.push({ attribute: "length", operator: ">=", value: Number(minLength), logic: filters.length === 0 ? "AND" : connector });
        }

        return filters;
    }

    async function onSearch(e) {
        e && e.preventDefault();
        setError(null);
        const filters = buildFilters();
        if (filters.length === 0) {
            setError("Please enter at least one filter");
            return;
        }

        try {
            const res = await fetch("/api/trails/search", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ filters }),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || "Search failed");
                return;
            }

            // trailController returns rows array directly
            setResults(Array.isArray(data) ? data : data.rows || data);
        } catch (err) {
            setError(String(err));
        }
    }

    async function fetchAll() {
        setError(null);
        try {
            const res = await fetch('/api/trails/all');
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Failed to load trails');
                return;
            }
            setResults(Array.isArray(data.trails) ? data.trails : []);
        } catch (err) {
            setError(String(err));
        }
    }

    return (
        <div className="p-6">
            <h2 className="text-xl mb-4">Search Trails</h2>
            <form onSubmit={onSearch} className="space-y-3">
                <div>
                    <label className="block text-sm">Name</label>
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="river, valley..." className="border p-1 w-full" />
                </div>

                <div>
                    <label className="block text-sm">Location</label>
                    <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="city, park..." className="border p-1 w-full" />
                </div>

                <div>
                    <label className="block text-sm">Difficulty</label>
                    <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="border p-1 w-full">
                        <option value="">Any</option>
                        <option value="Easy">Easy</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Hard">Hard</option>
                        <option value="Expert">Expert</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm">Min length (km)</label>
                    <input value={minLength} onChange={(e) => setMinLength(e.target.value)} type="number" step="0.1" className="border p-1 w-full" />
                </div>

                <div>
                    <label className="block text-sm">Connector between conditions</label>
                    <select value={connector} onChange={(e) => setConnector(e.target.value)} className="border p-1">
                        <option value="AND">AND</option>
                        <option value="OR">OR</option>
                    </select>
                </div>

                <div>
                    <button type="submit" className="bg-blue-600 text-white px-3 py-1 rounded mr-2">Search</button>
                    <button type="button" onClick={fetchAll} className="bg-green-600 text-white px-3 py-1 rounded">Load all trails</button>
                </div>
            </form>

            {error && <div className="text-red-600 mt-3">{error}</div>}

            <h3 className="mt-6">Results</h3>
            <table className="w-full border-collapse mt-2">
                <thead>
                    <tr>
                        <th className="border px-2 py-1">Name</th>
                        <th className="border px-2 py-1">Location</th>
                        <th className="border px-2 py-1">Length</th>
                        <th className="border px-2 py-1">Difficulty</th>
                    </tr>
                </thead>
                <tbody>
                    {results.map((r, i) => (
                        <tr key={i}>
                            <td className="border px-2 py-1">{r.name || r.NAME || r[1]}</td>
                            <td className="border px-2 py-1">{r.location || r.LOCATION || r[2]}</td>
                            <td className="border px-2 py-1">{r.length_km || r.LENGTH_KM || r.length || r[3]}</td>
                            <td className="border px-2 py-1">{r.difficulty_name || r.DIFFICULTY_NAME || r.difficulty || r[4]}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            
            {/* Completionists Table */}
            <h2 className="text-xl font-semibold mb-3">Completionist Hikers!</h2>

            <table className="table-auto border text-sm w-full">
                <thead>
                    <tr className="bg-gray-200">
                        <th className="border px-3 py-2 text-left">Username</th>
                        <th className="border px-3 py-2 text-left">Email</th>
                    </tr>
                </thead>


                <tbody>
                    {completionists.map((row, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                            <td className="border px-3 py-2">{row.USERNAME || row[2]}</td>
                            <td className="border px-3 py-2">{row.EMAIL || row[0]}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={loadCompletionists}>
                Refresh
            </button>
        </div>
    );
}

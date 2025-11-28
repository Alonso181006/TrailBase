import React, { useState, useEffect } from "react";

export default function TrailSearch() {
  const initialFilters = [
    { id: 1, attribute: "name", operator: "LIKE", value: "", logic: "AND" },
  ];

  const [filters, setFilters] = useState(initialFilters);

  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);
  const [completionists, setCompletionists] = useState([]);
  const [loading, setLoading] = useState(false);
  async function loadCompletionists() {
    try {
      const res = await fetch("/api/trails/completionists");
      const data = await res.json();
      if (!res.ok) throw new Error("Failed to fetch completionists");
      setCompletionists(data.rows || []);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadCompletionists();
    fetchAll();
  }, []);

  const addFilterRow = () => {
    setFilters([
      ...filters,
      {
        id: Date.now(),
        attribute: "name",
        operator: "LIKE",
        value: "",
        logic: "AND",
      },
    ]);
  };

  const removeFilterRow = (id) => {
    if (filters.length === 1) return;
    setFilters(filters.filter((f) => f.id !== id));
  };

  const updateFilter = (id, field, newValue) => {
    setFilters(
      filters.map((f) => (f.id === id ? { ...f, [field]: newValue } : f))
    );
  };

  async function onSearch(e) {
    e && e.preventDefault();
    setError(null);
    setLoading(true);

    const payload = filters.map((f, index) => {
      let val = f.value;

      if (f.operator === "LIKE" && !val.includes("%")) {
        val = `%${val.trim()}%`;
      }

      if (f.attribute === "length") {
        val = Number(val);
      }

      return {
        attribute: f.attribute,
        operator: f.operator,
        value: val,
        logic: index === 0 ? "AND" : f.logic,
      };
    });

    try {
      const res = await fetch("/api/trails/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filters: payload }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");

      setResults(Array.isArray(data) ? data : data.rows || data);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  function resetFilters() {
    setFilters(initialFilters);
    fetchAll();
  }

  async function fetchAll() {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/trails/all");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setResults(Array.isArray(data.trails) ? data.trails : []);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-emerald-900">Explore Trails</h1>
        <p className="text-gray-600 mt-2">
          Use the advanced filters below to find your perfect hike.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
          <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
            Filters
          </h2>

          <form onSubmit={onSearch} className="space-y-4">
            {filters.map((filter, index) => (
              <div
                key={filter.id}
                className="p-3 bg-gray-50 rounded-lg border border-gray-200 animate-in fade-in slide-in-from-top-2"
              >
                {index > 0 && (
                  <div className="mb-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                      Connector
                    </label>
                    <select
                      value={filter.logic}
                      onChange={(e) =>
                        updateFilter(filter.id, "logic", e.target.value)
                      }
                      className="block w-full mt-1 p-1.5 rounded border border-gray-300 text-sm font-medium text-emerald-800 bg-white"
                    >
                      <option value="AND">AND (Intersect)</option>
                      <option value="OR">OR (Union)</option>
                    </select>
                  </div>
                )}

                <div className="mb-2">
                  <label className="text-xs text-gray-500">Field</label>
                  <select
                    value={filter.attribute}
                    onChange={(e) =>
                      updateFilter(filter.id, "attribute", e.target.value)
                    }
                    className="block w-full p-2 rounded border border-gray-300 text-sm"
                  >
                    <option value="name">Trail Name</option>
                    <option value="location">Location</option>
                    <option value="difficulty">Difficulty</option>
                    <option value="length">Length (km)</option>
                  </select>
                </div>

                <div className="flex gap-2 mb-2">
                  <div className="w-1/3">
                    <label className="text-xs text-gray-500">Operation</label>
                    <select
                      value={filter.operator}
                      onChange={(e) =>
                        updateFilter(filter.id, "operator", e.target.value)
                      }
                      className="block w-full p-2 rounded border border-gray-300 text-sm"
                    >
                      <option value="LIKE">Has</option>
                      <option value="=">=</option>
                      <option value=">">&gt;</option>
                      <option value="<">&lt;</option>
                    </select>
                  </div>

                  <div className="w-2/3">
                    <label className="text-xs text-gray-500">Value</label>
                    {filter.attribute === "difficulty" ? (
                      <select
                        value={filter.value}
                        onChange={(e) =>
                          updateFilter(filter.id, "value", e.target.value)
                        }
                        className="block w-full p-2 rounded border border-gray-300 text-sm"
                      >
                        <option value="">Select...</option>
                        <option value="Easy">Easy</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Hard">Hard</option>
                        <option value="Expert">Expert</option>
                      </select>
                    ) : (
                      <input
                        type={filter.attribute === "length" ? "number" : "text"}
                        value={filter.value}
                        onChange={(e) =>
                          updateFilter(filter.id, "value", e.target.value)
                        }
                        className="block w-full p-2 rounded border border-gray-300 text-sm"
                        placeholder="Value..."
                      />
                    )}
                  </div>
                </div>

                {filters.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeFilterRow(filter.id)}
                    className="text-xs text-red-500 hover:text-red-700 underline w-full text-right"
                  >
                    Remove Condition
                  </button>
                )}
              </div>
            ))}

            <div className="flex flex-col gap-3 mt-4">
              <button
                type="button"
                onClick={addFilterRow}
                className="text-sm text-emerald-600 hover:text-emerald-800 font-medium border border-dashed border-emerald-300 p-2 rounded hover:bg-emerald-50 transition"
              >
                + Add Another Condition
              </button>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded-lg font-medium shadow-sm transition"
                >
                  {loading ? "Searching..." : "Search"}
                </button>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 px-4 rounded-lg font-medium transition"
                >
                  Reset
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-2 rounded border border-red-100">
                {error}
              </p>
            )}
          </form>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[400px]">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-semibold text-gray-700">Search Results</h3>
              <span className="text-xs font-medium text-gray-500 bg-white px-2 py-1 rounded border">
                {results.length} Trails Found
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600 table-fixed">
                <thead className="bg-gray-50 text-xs uppercase font-medium text-gray-500">
                  <tr>
                    <th className="px-6 py-3 max-w-[180px] whitespace-normal break-words">
                      Trail Name
                    </th>
                    <th className="px-6 py-3 max-w-[140px] whitespace-normal break-words">
                      Location
                    </th>
                    <th className="px-6 py-3 w-[120px]">Length</th>
                    <th className="px-6 py-3 w-[120px]">Difficulty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {results.length === 0 ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-6 py-12 text-center text-gray-400"
                      >
                        No trails found. Adjust filters or click "Reset" to see
                        all.
                      </td>
                    </tr>
                  ) : (
                    results.map((r, i) => (
                      <tr
                        key={i}
                        className="hover:bg-emerald-50 transition duration-150"
                      >
                        <td className="px-6 py-4 font-medium text-gray-900 max-w-[180px] whitespace-normal break-words">
                          {r.name || r.NAME || r[1]}
                        </td>
                        <td className="px-6 py-3 max-w-[140px] whitespace-normal break-words">
                          {r.location || r.LOCATION || r[2]}
                        </td>
                        <td className="px-6 py-4 w-[120px]">
                          {r.length_km || r.LENGTH_KM || r.length || r[3]} km
                        </td>
                        <td className="px-6 py-4 w-[120px]">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold
                                                ${
                                                  (r.difficulty_name ||
                                                    r.difficulty) === "Hard"
                                                    ? "bg-red-100 text-red-700"
                                                    : (r.difficulty_name ||
                                                        r.difficulty) ===
                                                      "Moderate"
                                                    ? "bg-yellow-100 text-yellow-700"
                                                    : "bg-green-100 text-green-700"
                                                }`}
                          >
                            {r.difficulty_name ||
                              r.DIFFICULTY_NAME ||
                              r.difficulty ||
                              r[4]}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">
                Division Query (Move to Community Tab Later)
              </h3>
              <button
                onClick={loadCompletionists}
                className="text-sm text-emerald-600 hover:underline"
              >
                Refresh List
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {completionists.map((user, idx) => (
                <div
                  key={idx}
                  className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-center space-x-3"
                >
                  <div className="h-10 w-10 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-600">
                    ★
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">
                      {user.USERNAME || user[2]}
                    </p>
                    <p className="text-xs text-gray-500">
                      {user.EMAIL || user[0]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

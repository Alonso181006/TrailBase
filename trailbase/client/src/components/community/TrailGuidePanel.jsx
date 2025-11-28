import React, { useState } from "react";

export default function TrailGuidePanel() {
  const [selectedCols, setSelectedCols] = useState(["name", "location"]); // Defaults
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const availableCols = [
    { key: "name", label: "Trail Name" },
    { key: "location", label: "Location" },
    { key: "length", label: "Length (km)" },
    { key: "elevationGain", label: "Elevation Gain (m)" },
  ];

  const handleCheckbox = (key) => {
    if (selectedCols.includes(key)) {
      if (selectedCols.length > 1) {
        setSelectedCols(selectedCols.filter((k) => k !== key));
      }
    } else {
      setSelectedCols([...selectedCols, key]);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/hikes/projection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attributes: selectedCols }),
      });
      const resData = await res.json();

      if (!res.ok) throw new Error(resData.error || "Failed to fetch");
      setData(resData.trails || []);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">Custom Trail Guide</h2>
        <p className="text-sm text-gray-500">
          Select the information you want to see and build your own report.
        </p>
      </div>

      <div className="bg-gray-50 p-5 rounded-lg border border-gray-100 mb-6">
        <h3 className="text-xs font-bold text-gray-500 uppercase mb-3">
          Select Columns:
        </h3>
        <div className="flex flex-wrap gap-4 mb-4">
          {availableCols.map((col) => (
            <label
              key={col.key}
              className="flex items-center space-x-2 cursor-pointer p-2 bg-white rounded border border-gray-200 hover:border-emerald-300 transition select-none"
            >
              <input
                type="checkbox"
                checked={selectedCols.includes(col.key)}
                onChange={() => handleCheckbox(col.key)}
                className="text-emerald-600 focus:ring-emerald-500 rounded"
              />
              <span className="text-sm font-medium text-gray-700">
                {col.label}
              </span>
            </label>
          ))}
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-emerald-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate Report"}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm border border-red-100">
          {error}
        </div>
      )}

      {data.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-xs uppercase font-medium text-gray-500">
              <tr>
                {selectedCols.map((colKey) => {
                  const label = availableCols.find(
                    (c) => c.key === colKey
                  )?.label;
                  return (
                    <th
                      key={colKey}
                      className="px-6 py-3 border-b border-gray-200"
                    >
                      {label}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-gray-50">
                  {selectedCols.map((colKey, colIdx) => {
                    let cellData = "—";
                    if (Array.isArray(row)) {
                      cellData = row[colIdx];
                    } else if (typeof row === "object") {
                      cellData =
                        row[colKey] || row[colKey.toUpperCase()] || row[colIdx];
                    }
                    return (
                      <td key={colIdx} className="px-6 py-4">
                        {cellData}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

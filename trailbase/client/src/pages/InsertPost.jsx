import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../components/NotificationContext";

export default function CreatePost({ userData }) {
  const { notify } = useNotification();
  const navigate = useNavigate();

  const now = new Date();
  const currentLocalYear = now.getFullYear();
  const currentLocalMonth = String(now.getMonth() + 1).padStart(2, "0");
  const currentLocalDay = String(now.getDate()).padStart(2, "0");

  const todayString = `${currentLocalYear}-${currentLocalMonth}-${currentLocalDay}`;
  const currentTimeString = now.toTimeString().slice(0, 5);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    visibility: "public",
    trailKey: "",
    date: new Date().toISOString().split("T")[0],
    startTime: "",
    endTime: "",
  });

  const [trails, setTrails] = useState([]);
  const [loading, setLoading] = useState(false);

  const getDuration = () => {
    if (!formData.startTime || !formData.endTime) return null;
    const start = new Date(`1970-01-01T${formData.startTime}`);
    const end = new Date(`1970-01-01T${formData.endTime}`);
    const diff = (end - start) / 1000 / 60;
    if (diff < 0) return "End time must be after start time";
    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    return `${hours}h ${mins}m`;
  };

  useEffect(() => {
    async function loadTrails() {
      try {
        const res = await fetch("/api/trails/all");
        const data = await res.json();
        setTrails(data.trails || data.rows || []);
      } catch (err) {
        console.error("Failed to load trails", err);
        notify("error", "Failed to load available trails.");
      }
    }
    loadTrails();
  }, [notify]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const selectedStartDateTime = new Date(
      `${formData.date}T${formData.startTime}`
    );
    const selectedEndDateTime = new Date(
      `${formData.date}T${formData.endTime}`
    );
    const currentDateTime = new Date();

    if (
      selectedStartDateTime > currentDateTime ||
      selectedEndDateTime > currentDateTime
    ) {
      notify("error", "You cannot log a hike in the future!");
      return;
    }

    if (!userData) {
      notify("error", "You must be logged in.");
      return;
    }

    setLoading(true);
    const [trailName, trailLocation] = formData.trailKey.split("|");

    try {
      const res = await fetch("/api/post/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userData.email,
          title: formData.title,
          content: formData.content,
          visibility: formData.visibility,
          trailName,
          trailLocation,
          date: formData.date,
          startTime: formData.startTime,
          endTime: formData.endTime,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create post");

      notify("success", "Hike logged and post created!");
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (err) {
      notify("error", String(err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-emerald-900 p-6 text-white">
          <h1 className="text-2xl font-bold">Log a Hike</h1>
          <p className="text-emerald-200 text-sm mt-1">
            Share your latest adventure with the community.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">
              Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Trail
                </label>
                <select
                  name="trailKey"
                  value={formData.trailKey}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                  required
                >
                  <option value="">-- Select a Trail --</option>
                  {trails.map((t, idx) => {
                    const name = t.name || t.NAME || t[0];
                    const loc = t.location || t.LOCATION || t[1];
                    return (
                      <option key={idx} value={`${name}|${loc}`}>
                        {name} ({loc})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  name="date"
                  max={todayString}
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
              Time Log
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 items-end">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Start Time
                </label>
                <input
                  type="time"
                  name="startTime"
                  max={
                    formData.date === todayString
                      ? currentTimeString
                      : undefined
                  }
                  value={formData.startTime}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  End Time
                </label>
                <input
                  type="time"
                  name="endTime"
                  max={
                    formData.date === todayString
                      ? currentTimeString
                      : undefined
                  }
                  value={formData.endTime}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>

              <div className="bg-white p-3 rounded-lg border border-gray-200 text-center">
                <span className="block text-xs text-gray-500 font-bold uppercase">
                  Total Duration
                </span>
                <span className="text-xl font-bold text-emerald-600">
                  {getDuration() || "--"}
                </span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">
              Your Story
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Post Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  name="content"
                  rows="4"
                  value={formData.content}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Who can see this?
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-gray-100 rounded transition">
                    <input
                      type="radio"
                      name="visibility"
                      value="public"
                      checked={formData.visibility === "public"}
                      onChange={handleChange}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Public</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer p-2 hover:bg-gray-100 rounded transition">
                    <input
                      type="radio"
                      name="visibility"
                      value="private"
                      checked={formData.visibility === "private"}
                      onChange={handleChange}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Private</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-6 rounded-lg text-white font-bold text-lg transition shadow-md
                ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-emerald-600 hover:bg-emerald-700 hover:shadow-lg"
                }`}
            >
              {loading ? "Logging Hike..." : "Post Hike Log"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

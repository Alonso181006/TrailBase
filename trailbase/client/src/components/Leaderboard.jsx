import React, { useEffect, useState } from "react";
import { useNotification } from "./NotificationContext";

export default function Leaderboard() {
  const { notify } = useNotification();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadLeaderBoard() {
    setLoading(true);
    try {
      const res = await fetch("/api/post/get-leaderboard");
      const data = await res.json();
      if (!res.ok) {
        notify("error", "Failed to fetch leaderboard data");
        return;
      }
      setLeaderboard(data.rows || []);
      notify("success", "Displaying updated leaderboard data");
    } catch (err) {
      console.error("Leaderboard load error:", err);
      notify("error", "Network error loading leaderboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeaderBoard();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-fit sticky top-24">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          Top Hikers
        </h3>
        <button
          onClick={loadLeaderBoard}
          className="text-xs font-medium text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 px-2 py-1 rounded transition"
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex justify-between items-center">
              <div className="h-4 bg-gray-100 rounded w-24"></div>
              <div className="h-4 bg-gray-100 rounded w-8"></div>
            </div>
          ))}
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">
          No data available yet.
        </div>
      ) : (
        <div className="space-y-4">
          {leaderboard.map((user, idx) => {
            const username = user.USERNAME || user[0];
            const count = user.POST_COUNT || user[1];

            return (
              <div
                key={idx}
                className="flex items-center justify-between group"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`
                      w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold shadow-sm border
                      ${
                        idx === 0
                          ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                          : idx === 1
                          ? "bg-gray-50 text-gray-700 border-gray-200"
                          : idx === 2
                          ? "bg-orange-50 text-orange-800 border-orange-200"
                          : "bg-white text-gray-500 border-gray-100"
                      }
                   `}
                  >
                    {idx + 1}
                  </div>

                  <span
                    className="font-medium text-gray-700 text-sm truncate max-w-[120px]"
                    title={username}
                  >
                    {username}
                  </span>
                </div>

                <div className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
                  {count} posts
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

import React, { useEffect } from "react";

export default function Notification({ message, type, onClose, duration = 4000 }) {
  // type: 'success', 'error', 'info', 'warning'

  useEffect(() => {
    if (message) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [message, duration, onClose]);

  if (!message) return null;

  const bgColor = {
    success: "bg-green-100 border-green-400 text-green-700",
    error: "bg-red-100 border-red-400 text-red-700",
    info: "bg-blue-100 border-blue-400 text-blue-700",
    warning: "bg-yellow-100 border-yellow-400 text-yellow-700",
  }[type] || "bg-gray-100 border-gray-400 text-gray-700";

  const icon = {
    success: "✓",
    error: "✕",
    info: "ℹ",
    warning: "⚠",
  }[type] || "•";

  return (
    <div className={`fixed top-4 right-4 border-l-4 p-4 rounded shadow-lg ${bgColor} max-w-md z-50 animate-slideIn`}>
      <div className="flex items-start">
        <span className="font-bold mr-3 text-lg">{icon}</span>
        <div>
          <p className="font-semibold">{type === "success" ? "Success!" : type === "error" ? "Error!" : "Info"}</p>
          <p className="text-sm">{message}</p>
        </div>
        <button
          onClick={onClose}
          className="ml-auto text-lg font-bold opacity-75 hover:opacity-100"
        >
          ×
        </button>
      </div>
    </div>
  );
}

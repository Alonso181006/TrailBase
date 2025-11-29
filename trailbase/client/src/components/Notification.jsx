import React, { useEffect } from "react";

const styles = {
  success: "bg-green-100 border-green-400 text-green-700",
  error: "bg-red-100 border-red-400 text-red-700",
  info: "bg-blue-100 border-blue-400 text-blue-700",
  warning: "bg-yellow-100 border-yellow-400 text-yellow-700",
};

const icons = {
  success: "✓",
  error: "✕",
  info: "ℹ",
  warning: "⚠",
};

export default function Notification({
  message,
  type,
  onClose,
  duration = 4000,
}) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const title = type.charAt(0).toUpperCase() + type.slice(1);

  return (
    <div
      className={`fixed bottom-4 right-4 border-l-4 p-4 rounded shadow-lg ${styles[type]} max-w-md z-50 animate-in fade-in slide-in-from-bottom-2`}
    >
      <div className="flex gap-3">
        <span className="text-lg flex-shrink-0">{icons[type]}</span>
        <div className="flex-1">
          <p className="font-semibold">{title}!</p>
          <p className="text-sm">{message}</p>
        </div>
        <button
          onClick={onClose}
          className="text-lg opacity-75 hover:opacity-100"
        >
          ×
        </button>
      </div>
    </div>
  );
}

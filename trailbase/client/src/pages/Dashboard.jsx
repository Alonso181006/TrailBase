import React from "react";
import { useEffect, useState } from "react";

function Dashboard({ userData }) {
  const [dbStatus, setDbStatus] = useState("Checking...");
  const [loading, setLoading] = useState(true);

  async function checkConnection() {
    const res = await fetch("/api/check-db-connection");
    const text = await res.text();
    setDbStatus(text);
    setLoading(false);
  }

  useEffect(() => {
    checkConnection();
  }, []);

  return (
    <div className="p-6 font-sans">
      <h1 className="text-xl">Current User</h1>
      {userData.email}
      Email
      {userData.EMAIL}
      <h1 className="text-xl">
        Database Connection Status:{" "}
        <span>{loading ? "Loading..." : dbStatus}</span>
      </h1>
      <hr className="my-4" />
    </div>
  );
}

export default Dashboard;

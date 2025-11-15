import React from "react";
import { useEffect, useState } from "react";

function Dashboard({ userData }) {
  const [dbStatus, setDbStatus] = useState("Checking...");
  const [loading, setLoading] = useState(true);
  const [demotable, setDemotable] = useState([]);
  const [resetMsg, setResetMsg] = useState("");
  const [insertMsg, setInsertMsg] = useState("");
  const [updateMsg, setUpdateMsg] = useState("");
  const [countMsg, setCountMsg] = useState("");

  async function fetchTable() {
    const res = await fetch("/api/demotable");
    const data = await res.json();
    setDemotable(data.data || []);
  }

  async function checkConnection() {
    const res = await fetch("/api/check-db-connection");
    const text = await res.text();
    setDbStatus(text);
    setLoading(false);
  }

  async function resetTable() {
    const res = await fetch("/api/initiate-demotable", { method: "POST" });
    const data = await res.json();
    if (data.success) {
      setResetMsg("Trailbase reset successfully!");
      fetchTable();
    } else setResetMsg("Error resetting table.");
  }

  async function insertRecord(e) {
    e.preventDefault();
    const id = e.target.insertId.value;
    const name = e.target.insertName.value;
    const res = await fetch("/api/insert-demotable", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name }),
    });
    const data = await res.json();
    setInsertMsg(data.success ? "Inserted successfully!" : "Insert failed.");
    fetchTable();
  }

  async function updateName(e) {
    e.preventDefault();
    const oldName = e.target.oldName.value;
    const newName = e.target.newName.value;
    const res = await fetch("/api/update-name-demotable", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldName, newName }),
    });
    const data = await res.json();
    setUpdateMsg(data.success ? "Updated successfully!" : "Update failed.");
    fetchTable();
  }

  async function countRows() {
    const res = await fetch("/api/count-demotable");
    const data = await res.json();
    if (data.success) setCountMsg(`Count: ${data.count}`);
    else setCountMsg("Error counting rows.");
  }

  useEffect(() => {
    checkConnection();
    fetchTable();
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
      <h2>Show Demotable</h2>
      <table border="1">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          {demotable.map((row, idx) => (
            <tr key={idx}>
              {row.map((col, cidx) => (
                <td key={cidx}>{col}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <hr className="my-4" />
      <h2>Reset Demotable</h2>
      <button onClick={resetTable}>Reset</button>
      <div>{resetMsg}</div>
      <hr className="my-4" />
      <h2>Insert Values into Demotable</h2>
      <form onSubmit={insertRecord}>
        <input name="insertId" type="number" placeholder="Enter ID" required />
        <input name="insertName" type="text" placeholder="Enter Name" />
        <button type="submit">Insert</button>
      </form>
      <div>{insertMsg}</div>
      <hr className="my-4" />
      <h2>Update Name</h2>
      <form onSubmit={updateName}>
        <input name="oldName" type="text" placeholder="Old Name" required />
        <input name="newName" type="text" placeholder="New Name" />
        <button type="submit">Update</button>
      </form>
      <div>{updateMsg}</div>
      <hr className="my-4" />
      <h2>Count Tuples</h2>
      <button onClick={countRows}>Count</button>
      <div>{countMsg}</div>
    </div>
  );
}

export default Dashboard;

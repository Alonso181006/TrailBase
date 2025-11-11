import { useNavigate } from "react-router-dom";
import { useState } from "react";

function Home({ setIsAuthenticated }) {
  const navigate = useNavigate();
  const [userData, setUserData] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    const email = e.target.insertEmail.value;
    const res = await fetch("/api/get-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();

    if (!data.info || data.info.length === 0) {
      setUserData("user does not exist");
      await createUser(email);
    } else {
      setIsAuthenticated(true);
      setUserData(data.info);
    }
  }

  async function createUser(email) {
    const res = await fetch("/api/create-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();
    setUserData("user created");
  }

  return (
    <div className="p-4">
      <h1>Welcome to the Home Page</h1>
      <p>Anyone can view this page.</p>
      <form onSubmit={handleLogin}>
        <input
          name="insertEmail"
          type="text"
          placeholder="Enter Email"
          required
        />
        <button type="submit">Log In</button>
      </form>
      <h1>User Data: {userData}</h1>
    </div>
  );
}

export default Home;

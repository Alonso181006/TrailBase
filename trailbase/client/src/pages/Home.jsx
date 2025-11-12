import { useNavigate } from "react-router-dom";
import { useState } from "react";

function Home({ setIsAuthenticated }) {
  const navigate = useNavigate();
  const [userData, setUserData] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    const identifier = e.target.identifier.value;
    const password = e.target.password.value;

    const res = await fetch("/api/auth-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });

    const data = await res.json();

    if (!data.info || data.info.length === 0) {
      setUserData("user does not exist");
      setIsSignUp(true);
    } else {
      setIsAuthenticated(true);
      navigate("/dashboard");
    }
  }

  async function createUser(e) {
    e.preventDefault();
    const email = e.target.email.value;
    const username = e.target.username.value;
    const password = e.target.password.value;

    const res = await fetch("/api/create-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, username, password }),
    });

    const data = await res.json();
    setIsAuthenticated(true);
    navigate("/dashboard");
  }

  return (
    <div className="p-4">
      <h1>Welcome to the Home Page</h1>
      <p>Anyone can view this page.</p>
      <form className="relative" onSubmit={isSignUp ? createUser : handleLogin}>
        {isSignUp ? (
          <>
            <input
              name="email"
              type="email"
              placeholder="Enter Email"
              required
            />
            <input
              name="username"
              type="text"
              placeholder="Choose Username"
              required
            />
            <input
              name="password"
              type="password"
              placeholder="Create Password"
              required
            />
          </>
        ) : (
          <>
            <input
              name="identifier"
              type="text"
              placeholder="Enter Email or Username"
              required
            />
            <input
              name="password"
              type="password"
              placeholder="Enter Password"
              required
            />
          </>
        )}

        <button type="submit">{isSignUp ? "Sign Up" : "Log In"}</button>
      </form>

      <h1>User Data: {userData}</h1>
    </div>
  );
}

export default Home;

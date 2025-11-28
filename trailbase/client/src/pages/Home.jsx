import { useNavigate } from "react-router-dom";
import { useState } from "react";

function Home({ setUserData, setIsAuthenticated }) {
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    const identifier = e.target.identifier.value;
    const password = e.target.password.value;

    const res = await fetch("/api/auth-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!data.info || data.info.length === 0) {
      setErrorMessage("User not found — create an account below!");
      setIsSignUp(true);
    } else {
      alert(JSON.stringify(data.info, null, 2));
      setUserData(data.info);
      setIsAuthenticated(true);
      navigate("/dashboard");
    }
  }

  async function createUser(e) {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    const email = e.target.email.value;
    const username = e.target.username.value;
    const password = e.target.password.value;

    const res = await fetch("/api/create-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, username, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (data.error) {
      setErrorMessage("Account creation failed. Try again.");
      return;
    }
    alert(JSON.stringify(data.info, null, 2));

    setUserData(data.info);

    setIsAuthenticated(true);
    navigate("/dashboard");
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center">
      <div className="w-full max-w-md p-8 space-y-6 bg-white shadow-xl rounded-xl">
        <h1 className="text-3xl font-bold text-center text-emerald-900">
          {isSignUp ? "Join the Adventure" : "Welcome Back"}
        </h1>
        {errorMessage && (
          <p className="text-center text-sm text-red-500 mt-2">
            {errorMessage}
          </p>
        )}
        <p className="text-center text-stone-500">
          {isSignUp
            ? "Sign up to track your hikes on Trailbase"
            : "Log in to access your hiking dashboard"}
        </p>
        <form
          key={isSignUp ? "signup-form" : "login-form"}
          onSubmit={isSignUp ? createUser : handleLogin}
          className="space-y-4"
        >
          {isSignUp ? (
            <>
              <input
                name="email"
                type="email"
                placeholder="Email"
                required
                className="w-full p-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition"
              />
              <input
                name="username"
                type="text"
                placeholder="Username"
                required
                className="w-full p-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition"
              />
              <input
                name="password"
                type="password"
                placeholder="Password"
                required
                className="w-full p-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition"
              />
            </>
          ) : (
            <>
              <input
                name="identifier"
                type="text"
                placeholder="Username"
                required
                className="w-full p-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition"
              />
              <input
                name="password"
                type="password"
                placeholder="Password"
                required
                className="w-full p-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition"
              />
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition duration-200 disabled:opacity-50 shadow-md"
          >
            {loading ? "Please wait..." : isSignUp ? "Sign Up" : "Log In"}
          </button>
        </form>
        <div className="text-center">
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMessage("");
            }}
            className="text-emerald-700 hover:underline mt-3 hover:text-emerald-800"
          >
            {isSignUp
              ? "Already have an account? Log in"
              : "Don't have an account? Sign up"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Home;

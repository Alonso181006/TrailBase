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

    setUserData(data.info);
    setIsAuthenticated(true);
    navigate("/dashboard");
  }

  return (
    <div className="min-h-screen flex bg-stone-50">
      <div className="hidden lg:block relative w-0 flex-1">
        <img
          className="absolute inset-0 h-full w-full object-cover"
          src="https://pintsizepilot.com/wp-content/uploads/2020/06/IMG_1423.jpeg"
        />
      </div>
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24 bg-stone-100 z-10 shadow-xl lg:shadow-none lg:w-1/2">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl font-extrabold text-emerald-900 tracking-tight">
              Trailbase
            </h1>
            <h2 className="mt-6 text-3xl font-bold text-stone-900">
              {isSignUp ? "Start your adventure" : "Welcome back, Hiker"}
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              {isSignUp
                ? "Join the community and track every step."
                : "Log in to view your community and latest trails."}
            </p>
          </div>

          <div className="mt-8">
            {errorMessage && (
              <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4">
                <p className="text-sm text-red-700">{errorMessage}</p>
              </div>
            )}

            <form
              key={isSignUp ? "signup-form" : "login-form"}
              onSubmit={isSignUp ? createUser : handleLogin}
              className="space-y-6"
            >
              {isSignUp && (
                <div>
                  <label className="block text-sm font-medium text-stone-700">
                    Email address
                  </label>
                  <div className="mt-1">
                    <input
                      name="email"
                      type="email"
                      required
                      className="appearance-none block w-full px-3 py-2 border border-stone-300 rounded-md shadow-sm placeholder-stone-400 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-stone-700">
                  {isSignUp ? "Username" : "Username / Email"}
                </label>
                <div className="mt-1">
                  <input
                    name={isSignUp ? "username" : "identifier"}
                    type="text"
                    required
                    className="appearance-none block w-full px-3 py-2 border border-stone-300 rounded-md shadow-sm placeholder-stone-400 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700">
                  Password
                </label>
                <div className="mt-1">
                  <input
                    name="password"
                    type="password"
                    required
                    className="appearance-none block w-full px-3 py-2 border border-stone-300 rounded-md shadow-sm placeholder-stone-400 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading
                    ? "Loading..."
                    : isSignUp
                    ? "Create Account"
                    : "Sign In"}
                </button>
              </div>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-stone-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-stone-100 text-stone-500">
                    {isSignUp
                      ? "Already have an account?"
                      : "New to Trailbase?"}
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setErrorMessage("");
                  }}
                  className="w-full flex justify-center py-2 px-4 border border-stone-300 rounded-md shadow-sm text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors cursor-pointer"
                >
                  {isSignUp ? "Log in instead" : "Create a new account"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;

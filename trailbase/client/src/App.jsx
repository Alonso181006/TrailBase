import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem("isAuthenticated") === "true"
  );

  const [userData, setUserData] = useState(() => {
    const storedUserData = localStorage.getItem("userData");
    return storedUserData ? JSON.parse(storedUserData) : null;
  });

  useEffect(() => {
    localStorage.setItem("isAuthenticated", isAuthenticated);
    if (userData) {
      localStorage.setItem("userData", JSON.stringify(userData));
    }
  }, [isAuthenticated, userData]);

  return (
    <Router>
      {isAuthenticated ? (
        <Navbar setIsAuthenticated={setIsAuthenticated} />
      ) : (
        <></>
      )}

      <Routes>
        {/* Public Routes */}
        <Route
          path="/"
          element={
            <Home
              setIsAuthenticated={setIsAuthenticated}
              setUserData={setUserData}
            />
          }
        />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <Dashboard userData={userData} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <Profile userData={userData} />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;

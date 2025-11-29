import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import {
  NotificationProvider,
  useNotification,
} from "./components/NotificationContext";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import TrailSearch from "./pages/TrailSearch";
import InsertPost from "./pages/InsertPost";
import Hikes from "./pages/Hikes";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import ResetButton from "./components/ResetButton";
import Community from "./pages/Community";
import Feed from "./pages/Feed";

function AppContent() {
  const { notify } = useNotification();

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

  async function resetTable() {
    try {
      const res = await fetch("/api/initiate-trailbase", { method: "POST" });
      const data = await res.json();

      if (data.success) {
        notify("success", "Trailbase reset successfully!");
      } else {
        notify("error", "Error resetting table.");
      }
    } catch (err) {
      notify("error", "Network error during reset.");
    }
  }

  const resetApp = () => {
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userData");
    setIsAuthenticated(false);
    setUserData(null);
    resetTable();
  };

  return (
    <Router>
      {isAuthenticated ? (
        <Navbar setIsAuthenticated={setIsAuthenticated} userData={userData} />
      ) : null}

      <Routes>
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Home
                setIsAuthenticated={setIsAuthenticated}
                setUserData={setUserData}
              />
            )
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
          path="/feed"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <Feed userData={userData} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/trails"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <TrailSearch />
            </ProtectedRoute>
          }
        />

        <Route
          path="/post"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <InsertPost userData={userData} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/all-hikes"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <Hikes />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <Profile userData={userData} setUserData={setUserData} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/community"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <Community />
            </ProtectedRoute>
          }
        />
      </Routes>
      <ResetButton resetApp={resetApp} />
    </Router>
  );
}

function App() {
  return (
    <NotificationProvider>
      <AppContent />
    </NotificationProvider>
  );
}

export default App;

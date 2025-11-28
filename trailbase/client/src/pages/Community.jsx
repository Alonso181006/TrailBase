import React, { useState, useEffect } from "react";
import TrendingTrailsPanel from "../components/community/TrendingTrailsPanel";
import PowerUsersPanel from "../components/community/PowerUsersPanel";
import CompletionistsPanel from "../components/community/CompletionistsPanel";
import UsersByTrailPanel from "../components/community/UsersByTrailPanel";
import TrailGuidePanel from "../components/community/TrailGuidePanel";

export default function Community() {
  const [activeTab, setActiveTab] = useState("trails");

  const tabClass = (tabName) => `
    px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200
    ${
      activeTab === tabName
        ? "bg-white text-emerald-700 shadow-sm"
        : "text-gray-500 hover:text-gray-700 hover:bg-gray-200"
    }
  `;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-emerald-900">Community Hub</h1>
        <p className="text-gray-600 mt-2">
          Explore trending locations and meet our most active hikers.
        </p>
      </div>

      <div className="flex space-x-1 bg-gray-200 p-1 rounded-xl w-fit mb-8">
        <button
          onClick={() => setActiveTab("trails")}
          className={tabClass("trails")}
        >
          Popular Trails
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={tabClass("users")}
        >
          Power Users
        </button>
        <button
          onClick={() => setActiveTab("completionists")}
          className={tabClass("completionists")}
        >
          Completionists
        </button>
        <button
          onClick={() => setActiveTab("hikersByTrail")}
          className={tabClass("hikersByTrail")}
        >
          Hikers by Trail
        </button>
        <button
          onClick={() => setActiveTab("guide")}
          className={tabClass("guide")}
        >
          Custom Guide
        </button>
      </div>

      <div>
        {activeTab === "trails" && <TrendingTrailsPanel />}
        {activeTab === "users" && <PowerUsersPanel />}
        {activeTab === "completionists" && <CompletionistsPanel />}
        {activeTab === "hikersByTrail" && <UsersByTrailPanel />}
        {activeTab === "guide" && <TrailGuidePanel />}
      </div>
    </div>
  );
}

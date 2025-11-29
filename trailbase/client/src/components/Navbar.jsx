import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

function Navbar({ setIsAuthenticated, userData }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  const handleLogout = () => {
    localStorage.setItem("isAuthenticated", "false");
    setIsAuthenticated(false);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const isActive = (path) => location.pathname === path;
  const linkClass = (path) =>
    `font-medium transition ${
      isActive(path) ? "text-white" : "text-emerald-200 hover:text-white"
    }`;

  const defaultPfp =
    "https://upload.wikimedia.org/wikipedia/commons/a/ac/Default_pfp.jpg";
  const userPfp = userData?.profilePicture || userData?.image || defaultPfp;

  return (
    <nav className="bg-emerald-900 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <Link
            to="/feed"
            className="text-2xl font-bold tracking-tight text-white flex items-center gap-2"
          >
            <span>Trailbase</span>
          </Link>

          <div className="hidden md:flex space-x-6">
            <Link to="/feed" className={linkClass("/feed")}>
              Feed
            </Link>

            <Link to="/trails" className={linkClass("/trails")}>
              Explore Trails
            </Link>

            <Link to="/community" className={linkClass("/community")}>
              Community
            </Link>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Link
            to="/post"
            className="hidden md:block bg-emerald-500 hover:bg-emerald-400 text-white px-4 py-2 rounded-full font-semibold transition shadow-sm"
          >
            + Log Hike
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center space-x-2 focus:outline-none"
            >
              <div className="w-9 h-9 rounded-full border-2 border-emerald-600 bg-emerald-700 hover:border-emerald-400 transition overflow-hidden">
                <img
                  src={userPfp}
                  alt="Profile"
                  className="w-full h-full object-cover cursor-pointer"
                />
              </div>
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-5 w-48 bg-white rounded-lg shadow-xl py-2 text-gray-800 border border-gray-100 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-4 py-2 border-b border-gray-100 mb-1">
                  <p className="text-xs text-gray-500 uppercase font-bold">
                    Account
                  </p>
                </div>

                <Link
                  to="/profile"
                  className="block px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 transition"
                  onClick={() => setIsProfileOpen(false)}
                >
                  My Profile
                </Link>
                <Link
                  to="/dashboard"
                  className="block px-4 py-2 hover:bg-emerald-50 hover:text-emerald-700 transition"
                  onClick={() => setIsProfileOpen(false)}
                >
                  My Hike Logs
                </Link>

                <div className="border-t border-gray-100 my-1"></div>

                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

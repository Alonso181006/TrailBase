import { Link } from "react-router-dom";

function Navbar({ setIsAuthenticated }) {
  const handleLogout = () => {
    localStorage.setItem("isAuthenticated", "false");
    setIsAuthenticated(false);
  };

  return (
    <nav className="bg-blue-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <Link
          to="/dashboard"
          className="text-2xl font-bold tracking-tight hover:text-blue-200 transition"
        >
          Trailbase
        </Link>

        <ul className="flex space-x-6 items-center">

          <li className="space-x-6">
            <Link
              to="/dashboard"
              className="hover:text-blue-200 font-medium transition"
            >
              Dashboard
            </Link>
            <Link
              to="/profile"
              className="hover:text-blue-200 font-medium transition"
            >
              Profile
            </Link>
            <Link
              to="/trails"
              className="hover:text-blue-200 font-medium transition"
            >
              Trails
            </Link>
            <Link
              to="/post"
              className="hover:text-blue-200 font-medium transition"
            >
              Post
            </Link>
            
            <Link
              to="/hikes"
              className="hover:text-blue-200 font-medium transition"
            >
              Hikes
            </Link>
            <Link
              to="/all-hikes"
              className="hover:text-blue-200 font-medium transition"
            >
              All Hikes
            </Link>
            <Link
              to="/popular-trails"
              className="hover:text-blue-200 font-medium transition"
            >
              Popular Trails
            </Link>
            <Link
              to="/power-users"
              className="hover:text-blue-200 font-medium transition"
            >
              Power Users
            </Link>
          </li>
          <li>
            <button
              onClick={handleLogout}
              className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 hover:text-blue-700 transition"
            >
              Logout
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;

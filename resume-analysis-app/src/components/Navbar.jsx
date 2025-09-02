import { NavLink } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../useAuth.js"; // Updated import to useAuth.js

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth(); // Get user and logout from context

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = async () => {
    try {
      await logout(); // Use logout from AuthContext
      setIsOpen(false); // Close the menu on logout
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <NavLink to="/" className="navbar-logo">
          CV Genie
        </NavLink>
        <button className="navbar-toggle" onClick={toggleMenu} aria-label="Toggle navigation">
          <span className="navbar-toggle-icon">☰</span>
        </button>
        <div className={`navbar-links ${isOpen ? "open" : ""}`}>
          <NavLink
            to="/"
            className={({ isActive }) => (isActive ? "navbar-link active" : "navbar-link")}
            onClick={() => setIsOpen(false)}
          >
            About
          </NavLink>
          <NavLink
            to="/resume-analysis"
            className={({ isActive }) => (isActive ? "navbar-link active" : "navbar-link")}
            onClick={() => setIsOpen(false)}
          >
            Resume Analysis
          </NavLink>
          <NavLink
            to="/multiple-resume-analysis"
            className={({ isActive }) => (isActive ? "navbar-link active" : "navbar-link")}
            onClick={() => setIsOpen(false)}
          >
            Multiple Resume Analysis
          </NavLink>
          <NavLink
            to="/editable-template"
            className={({ isActive }) => (isActive ? "navbar-link active" : "navbar-link")}
            onClick={() => setIsOpen(false)}
          >
            Editable Template
          </NavLink>
          {/* Conditionally render Login/Logout based on user authentication state */}
          {user ? (
            <button
              className="navbar-link"
              onClick={handleLogout}
              style={{ background: "none", border: "none", cursor: "pointer" }}
            >
              Logout
            </button>
          ) : (
            <NavLink
              to="/login"
              className={({ isActive }) => (isActive ? "navbar-link active" : "navbar-link")}
              onClick={() => setIsOpen(false)}
            >
              Login
            </NavLink>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <a href="/" className="logo">
          <span className="logo-icon">Re</span>-wise
        </a>
      </div>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? "✕" : "☰"}
      </button>
      <div className={`navbar-links ${menuOpen ? "active" : ""}`}>
        {user ? (
          <>
            <span className="nav-user">Hello, {user.name}</span>
            <button className="btn btn-outline" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <a href="/login" className="btn btn-outline">
              Login
            </a>
            <a href="/register" className="btn btn-primary">
              Sign Up
            </a>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

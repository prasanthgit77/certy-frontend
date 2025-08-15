import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [username, setUsername] = useState(localStorage.getItem("username") || "");
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  useEffect(() => {
    const onStorage = () => {
      setToken(localStorage.getItem("token"));
      setUsername(localStorage.getItem("username") || "");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  const onLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setToken(null);
    setUsername("");
    navigate("/login");
  };

  const onAuthPage = ["/login", "/signup"].includes(location.pathname);

  // public profile when path starts with /u/
  const isPublicProfile = location.pathname.startsWith("/u/");

  return (
    <nav className="navbar">
      <div className="nav-left">
        <span className="logo">Certy</span>
        {!onAuthPage && token && !isPublicProfile && (
          <span className="nav-subtle">Hello, {username}</span>
        )}
      </div>

      <div className="nav-right">
        <button
          className="ghost"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        >
          {theme === "light" ? "🌙" : "☀️"}
        </button>

        {isPublicProfile ? (
          <Link className="nav-link" to="/signup">Signup</Link>
        ) : !token ? (
          <>
            <Link className="nav-link" to="/login">Login</Link>
            <Link className="nav-link" to="/signup">Signup</Link>
          </>
        ) : (
          <>
            <Link className="nav-link" to="/dashboard">Dashboard</Link>
            <Link className="nav-link" to="/profile-setup">Profile</Link>
            <button className="btn danger" onClick={onLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}

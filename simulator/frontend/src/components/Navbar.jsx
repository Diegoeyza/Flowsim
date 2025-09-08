import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import "./Navbar.css"; 

export default function Navbar({ user }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/"); // redirect to login
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Link to="/home" className="navbar-logo">
          FlowSim
        </Link>
        <Link to="/create-project" className="navbar-link">
          Create Project
        </Link>
        <Link to="/editor" className="navbar-link">
          Flow Editor
        </Link>
        <Link to="/load-project" className="navbar-link">
          Load Project
        </Link>
      </div>

      <div className="navbar-right">
        {user && (
          <>
            <span className="navbar-user">
              {user.displayName || user.email}
            </span>
            <button className="navbar-logout" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
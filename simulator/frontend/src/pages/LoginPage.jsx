import React from "react";
import "../CSSstyles/LoginPage.css";

export default function LoginPage({ onSuccess }) {
  const handleClick = () => {
    console.log("Login button clicked");
    onSuccess();
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1 className="login-title">Welcome to FlowSim</h1>
        <p className="login-subtitle">
          Your simulator for designing and testing industrial flow systems.
        </p>
        <button className="login-button" onClick={handleClick}>
          Log In
        </button>
      </div>
    </div>
  );
}

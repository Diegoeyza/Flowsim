import React from "react";
import "../CSSstyles/LoginPage.css";
import { signInWithGoogle } from "../firebase";

export default function LoginPage({ onSuccess }) {
  const handleGoogleLogin = async () => {
    try {
      const user = await signInWithGoogle();
      console.log("Google login success:", user);
      onSuccess(user);
    } catch (err) {
      console.error("Login failed", err);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1 className="login-title">Welcome to FlowSim</h1>
        <p className="login-subtitle">
          Your simulator for designing and testing industrial flow systems.
        </p>
        <button className="login-button" onClick={handleGoogleLogin}>
          Log in with Google
        </button>
      </div>
    </div>
  );
}

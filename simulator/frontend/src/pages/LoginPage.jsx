import React from "react";
import "../CSSstyles/LoginPage.css";
import { signInWithGoogle } from "../firebase";
import { API_URL } from "../config";

export default function LoginPage({ onSuccess }) {
  const handleGoogleLogin = async () => {
    try {
      const fbUser = await signInWithGoogle();

      // Save user in backend
      const res = await fetch(`${API_URL}/api/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firebase_uid: fbUser.uid,
          email: fbUser.email,
          name: fbUser.displayName
        }),
      });
      const backendUser = await res.json();

      onSuccess(backendUser); //passing the user id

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

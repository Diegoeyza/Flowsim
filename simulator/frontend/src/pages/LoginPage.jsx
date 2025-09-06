import React from "react";

export default function LoginPage({ onSuccess }) {
  const handleClick = () => {
    console.log("Login button clicked");
    onSuccess(); 
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", marginTop: "50px" }}>
      <button onClick={handleClick}>Login</button>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import CreateProjectPage from "./pages/CreateProjectPage";
import FlowEditorPage from "./FlowEditor";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    console.log("loggedIn changed:", loggedIn);
  }, [loggedIn]);

  const handleLoginSuccess = () => {
    setLoggedIn(true);
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* login */}
        <Route
          path="/"
          element={
            loggedIn ? (
              <Navigate to="/home" replace />
            ) : (
              <LoginPage onSuccess={handleLoginSuccess} />
            )
          }
        />

        {/* home */}
        <Route
          path="/home"
          element={loggedIn ? <HomePage /> : <Navigate to="/" replace />}
        />

        {/* create project */}
        <Route
          path="/create-project"
          element={
            loggedIn ? <CreateProjectPage /> : <Navigate to="/" replace />
          }
        />

        {/* flow editor */}
        <Route
          path="/editor"
          element={loggedIn ? <FlowEditorPage /> : <Navigate to="/" replace />}
        />

        {/* load project placeholder */}
        <Route
          path="/load-project"
          element={
            loggedIn ? (
              <div>Load Project Coming Soon...</div>
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

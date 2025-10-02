import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { subscribeToAuthChanges } from "./firebase";
import { API_URL } from "./config";

import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import CreateProjectPage from "./pages/CreateProjectPage";
import FlowEditorPage from "./FlowEditor";
import Processes from "./pages/ProcessesPage";
import Elements from "./pages/ElementsPage";
import SimulationResult from "./pages/SimulationResult";
import SharedSimulation from "./pages/SharedSimulation";
import { SimulationProvider } from "./context/SimulationContext";

import Navbar from "./components/Navbar";
import "./Test.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const res = await fetch(`${API_URL}/api/users/${firebaseUser.uid}`);
          const backendUser = await res.json();
          setUser(backendUser);
        } catch (err) {
          console.error("Failed to fetch backend user:", err);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setAuthLoading(false);
      console.log("finished auth");
    });

    return () => unsubscribe();
  }, []);

  return (
    <SimulationProvider>
      <BrowserRouter>
        <div>{user && <Navbar user={user} />}</div>
        <Routes>
          {/* login */}
          <Route
            path="/"
            element={
              authLoading ? (
                <div>Loading...</div>
              ) : user ? (
                <Navigate to="/home" replace />
              ) : (
                <LoginPage onSuccess={setUser} />
              )
            }
          />

          {/* home */}
          <Route
            path="/home"
            element={
              user ? <HomePage user={user} /> : <Navigate to="/" replace />
            }
          />

          {/* create project */}
          <Route
            path="/create-project"
            element={
              user ? (
                <CreateProjectPage user={user} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          {/* flow editor */}
          <Route
            path="/editor/:projectId/:processId"
            element={
              user ? (
                <FlowEditorPage user={user} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          {/* create/load processes */}
          <Route
            path="/processes/:projectId"
            element={
              user ? <Processes user={user} /> : <Navigate to="/" replace />
            }
          />

          {/* see and create elements */}
          <Route
            path="/elements/:projectId"
            element={
              user ? <Elements user={user} /> : <Navigate to="/" replace />
            }
          />

          {/* see the simulation data */}
          <Route
            path="/editor/:projectId/:processId/simulationResults"
            element={
              user ? (
                <SimulationResult user={user} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          {/* share the simulation data */}
          <Route path="/share/:simulationId" element={<SharedSimulation />} />
        </Routes>
      </BrowserRouter>
    </SimulationProvider>
  );
}

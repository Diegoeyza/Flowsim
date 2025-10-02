import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../CSSstyles/ProcessesPage.css";
import { API_URL } from "../config";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { IconButton } from "@mui/material";

export default function Processes({ user }) {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [processes, setProcesses] = useState([]);
  const [showInput, setShowInput] = useState(false);
  const [newProcessName, setNewProcessName] = useState("");
  const [editingProcessId, setEditingProcessId] = useState(null);
  const [editedName, setEditedName] = useState("");
  const [showDescription, setShowDescription] = useState(false);

  // Fetch project info
  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await fetch(`${API_URL}/api/projects/${projectId}`);
        const data = await res.json();
        setProject(data);
        console.log(data.description);
      } catch (err) {
        console.error("Failed to fetch project:", err);
      }
    };
    if (projectId) fetchProject();
  }, [projectId]);

  // Fetch processes for this project
  useEffect(() => {
    const fetchProcesses = async () => {
      try {
        const res = await fetch(
          `${API_URL}/api/projects/${projectId}/processes`
        );
        const data = await res.json();
        setProcesses(data);
      } catch (err) {
        console.error("Failed to fetch processes:", err);
      }
    };
    if (projectId) fetchProcesses();
  }, [projectId]);

  // Handle process creation
  const handleCreateProcess = async () => {
    if (!newProcessName.trim()) return;

    try {
      const res = await fetch(`${API_URL}/api/processes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project_id: projectId, name: newProcessName }),
      });

      if (!res.ok) throw new Error("Failed to create process");
      const newProcess = await res.json();

      setProcesses((prev) => [...prev, newProcess]);
      setNewProcessName("");
      setShowInput(false);

      navigate(
        `/editor/${projectId}/${newProcess.id}?process_id=${newProcess.id}`
      );
    } catch (err) {
      console.error("Error creating process:", err);
    }
  };

  return (
    <div className="process-container">
      <div className="process-card" style={{ position: "relative" }}>
        <IconButton
          onClick={() => navigate("/home")}
          style={{
            position: "absolute",
            top: "1rem",
            left: "1rem",
            color: "white",
          }}
        >
          <ArrowBackIcon />
        </IconButton>

        <div style={{ position: "relative", marginBottom: "1rem" }}>
          <h1 className="home-title">
            {project ? `Project ${project.name}` : "Project"}
          </h1>

          {project && (
            <div
              onClick={() => setShowDescription((prev) => !prev)}
              style={{
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                color: "#aaa",
                fontStyle: "italic",
                userSelect: "none",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#aaa")}
            >
              <span
                style={{
                  display: "inline-block",
                  marginRight: "0.5rem",
                  transition: "transform 0.2s",
                  transform: showDescription ? "rotate(90deg)" : "rotate(0deg)",
                }}
              >
                ▶
              </span>
              <span>Description</span>
            </div>
          )}

          {showDescription && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                backgroundColor: "#2a2a2a",
                color: "#ccc",
                padding: "0.5rem 1rem",
                borderRadius: "6px",
                marginTop: "0.25rem",
                zIndex: 10,
                boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
              }}
            >
              {project.description || "No description"}
            </div>
          )}
        </div>

        {/* Scrollable processes list */}
        <div
          className="recent-processes"
          style={{
            width: "100%",
            marginTop: "1rem",
            maxHeight: "250px",
            minHeight: "100px",
            overflowY: "auto",
            padding: "0.5rem",
            backgroundColor: "#2a2a2a",
            borderRadius: "12px",
          }}
        >
          {processes.length ? (
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {processes.map((proc) => (
                <li
                  key={proc.id}
                  style={{
                    padding: "0.5rem 1rem",
                    marginBottom: "0.5rem",
                    borderRadius: "10px",
                    backgroundColor: "#3a3a3a",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#505050";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#3a3a3a";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  {editingProcessId === proc.id ? (
                    <input
                      value={editedName}
                      onChange={(e) => setEditedName(e.target.value)}
                      onClick={(e) => e.stopPropagation()} // prevent navigation
                      onKeyDown={async (e) => {
                        if (e.key === "Enter") {
                          try {
                            const res = await fetch(
                              `${API_URL}/api/processes/${proc.id}`,
                              {
                                method: "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ name: editedName }),
                              }
                            );
                            if (!res.ok)
                              throw new Error("Failed to update process");
                            const updated = await res.json();
                            setProcesses((prev) =>
                              prev.map((p) => (p.id === proc.id ? updated : p))
                            );
                            setEditingProcessId(null);
                          } catch (err) {
                            console.error("Error updating process:", err);
                            alert("Failed to update process name");
                          }
                        } else if (e.key === "Escape") {
                          setEditingProcessId(null);
                        }
                      }}
                      style={{ flexGrow: 1, marginRight: "0.5rem" }}
                    />
                  ) : (
                    <span
                      onClick={() =>
                        navigate(
                          `/editor/${projectId}/${proc.id}?process_id=${proc.id}`
                        )
                      }
                      style={{ flexGrow: 1 }}
                    >
                      {proc.name}
                    </span>
                  )}

                  {/* Edit button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingProcessId(proc.id);
                      setEditedName(proc.name);
                    }}
                    style={{
                      marginLeft: "0.5rem",
                      backgroundColor: "rgba(203, 187, 47, 1)",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      padding: "0.25rem 0.5rem",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>

                  {/* Clone button */}
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      try {
                        const res = await fetch(
                          `${API_URL}/api/processes/${proc.id}`
                        );
                        if (!res.ok) throw new Error("Failed to fetch process");
                        const original = await res.json();

                        const cloneRes = await fetch(
                          `${API_URL}/api/processes`,
                          {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              project_id: projectId,
                              name: `${original.name} (Copy)`,
                              config: original.config,
                            }),
                          }
                        );
                        if (!cloneRes.ok)
                          throw new Error("Failed to clone process");
                        const newProcess = await cloneRes.json();

                        setProcesses((prev) => [...prev, newProcess]);
                      } catch (err) {
                        console.error("Error cloning process:", err);
                        alert("Failed to clone process");
                      }
                    }}
                    style={{
                      marginLeft: "0.5rem",
                      backgroundColor: "#0a5",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      padding: "0.25rem 0.5rem",
                      cursor: "pointer",
                    }}
                  >
                    Clone
                  </button>

                  {/* Delete button */}
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      const confirmDelete = window.confirm(
                        `Are you sure you want to delete the process "${proc.name}"?`
                      );
                      if (!confirmDelete) return;

                      try {
                        const res = await fetch(
                          `${API_URL}/api/processes/${proc.id}`,
                          {
                            method: "DELETE",
                          }
                        );
                        if (!res.ok)
                          throw new Error("Failed to delete process");
                        setProcesses((prev) =>
                          prev.filter((p) => p.id !== proc.id)
                        );
                      } catch (err) {
                        console.error("Error deleting process:", err);
                      }
                    }}
                    style={{
                      marginLeft: "0.5rem",
                      backgroundColor: "rgba(210, 43, 43, 1)",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      padding: "0.25rem 0.5rem",
                      cursor: "pointer",
                    }}
                  >
                    X
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: "#aaa" }}>No processes found</p>
          )}
        </div>

        {/* New process input */}
        {showInput && (
          <div style={{ marginTop: "1rem" }}>
            <input
              type="text"
              placeholder="Enter process name"
              value={newProcessName}
              onChange={(e) => setNewProcessName(e.target.value)}
              style={{
                padding: "0.5rem",
                borderRadius: "8px",
                border: "1px solid #555",
                backgroundColor: "#2a2a2a",
                color: "white",
                marginRight: "0.5rem",
              }}
            />
            <button
              className="process-button create-btn"
              onClick={handleCreateProcess}
            >
              Save
            </button>
            <button
              className="process-button"
              style={{ marginLeft: "0.5rem", backgroundColor: "#555" }}
              onClick={() => {
                setShowInput(false);
                setNewProcessName("");
              }}
            >
              Cancel
            </button>
          </div>
        )}

        <div className="process-buttons" style={{ marginTop: "1rem" }}>
          <button
            className="process-button create-btn"
            onClick={() => setShowInput(true)}
          >
            New Process
          </button>
          <button
            className="process-button create-btn"
            onClick={() => navigate(`/elements/${projectId}`)}
          >
            Elements
          </button>
        </div>
      </div>
    </div>
  );
}

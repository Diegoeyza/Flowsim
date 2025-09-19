import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../CSSstyles/ProcessesPage.css";
import { API_URL } from "../config";

export default function Processes({ user }) {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [processes, setProcesses] = useState([]);
  const [showInput, setShowInput] = useState(false);
  const [newProcessName, setNewProcessName] = useState("");

  // Fetch project info
  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await fetch(`${API_URL}/api/projects/${projectId}`);
        const data = await res.json();
        setProject(data);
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
        const res = await fetch(`http://localhost:4000/api/projects/${projectId}/processes`);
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
      const res = await fetch("http://localhost:4000/api/processes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project_id: projectId, name: newProcessName }),
      });

      if (!res.ok) throw new Error("Failed to create process");
      const newProcess = await res.json();

      setProcesses((prev) => [...prev, newProcess]);
      setNewProcessName("");
      setShowInput(false);

      navigate(`/editor/${projectId}?process_id=${newProcess.id}`);
    } catch (err) {
      console.error("Error creating process:", err);
    }
  };

  return (
    <div className="process-container">
      <div className="process-card">
        <div>
          <h1 className="home-title">
            {project ? `Project ${project.name}` : "Project"}
          </h1>
          <h3 className="home-subtitle">Existing Processes:</h3>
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
              {processes.length ? (
                processes.map((proc) => (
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
                    <span
                    onClick={() =>
                        navigate(`/editor/${projectId}?process_id=${proc.id}`)
                    }
                    style={{ flexGrow: 1 }}
                    >
                    {proc.name}
                    </span>
                        <button
                        onClick={async (e) => {
                            e.stopPropagation(); 
                            const confirmDelete = window.confirm(
                            `Are you sure you want to delete the process "${proc.name}"?`
                            );
                            if (!confirmDelete) return;

                            try {
                            const res = await fetch(
                                `http://localhost:4000/api/processes/${proc.id}`,
                                { method: "DELETE" }
                            );
                            if (!res.ok) throw new Error("Failed to delete process");
                            setProcesses((prev) => prev.filter((p) => p.id !== proc.id));
                            } catch (err) {
                            console.error("Error deleting process:", err);
                            }
                        }}
                        style={{
                            marginLeft: "1rem",
                            backgroundColor: "#a00",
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
                ))
            ) : (
                <p style={{ color: "#aaa" }}>No processes found</p>
            )}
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

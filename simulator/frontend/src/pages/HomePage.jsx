import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../CSSstyles/HomePage.css";
import { API_URL } from "../config";

export default function HomePage({ user }) {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");

  // Fetch projects for this user
  useEffect(() => {
    console.log(user)
    const fetchProjects = async () => {
      try {
        const res = await fetch(`${API_URL}/api/projects?user_id=${user.id}`);
        if (!res.ok) throw new Error("Failed to fetch projects");
        const data = await res.json();
        setProjects(data);
      } catch (err) {
        console.error(err);
      }
    };

    if (user) fetchProjects();
  }, [user]);

  // Filtered projects
  const filteredProjects = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="home-container">
      <div className="home-card">
        <h1 className="home-title">Welcome, {user?.name || "User"}!</h1>
        <p className="home-subtitle">Start by creating a project</p>

        <div className="home-buttons">
          <button 
            className="home-button create-btn"
            onClick={() => navigate("/create-project")}
          >
            Create New Project
          </button>
        </div>

        {/* Search field */}
        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: "0.5rem 1rem",
            borderRadius: "10px",
            border: "none",
            marginTop: "1rem",
            width: "100%",
            boxSizing: "border-box",
          }}
        />

        {/* Projects list */}
        <div
          className="recent-projects"
          style={{
            width: "100%",
            marginTop: "1rem",
            maxHeight: "200px",   
            minHeight: "100px",   
            overflowY: "auto",
            padding: "0.5rem",
            backgroundColor: "#2a2a2a",
            borderRadius: "12px",
          }}
        >
          {filteredProjects.length ? (
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {filteredProjects.map((project) => (
                <li
                  key={project.id}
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
                      navigate(`/processes/${project.id}`, { state: { project } })
                    }
                    style={{ flexGrow: 1 }}
                  >
                    {project.name}
                  </span>

                  <button
                    onClick={async (e) => {
                      e.stopPropagation(); // prevent triggering navigation
                      const confirmDelete = window.confirm(
                        `Are you sure you want to delete the project "${project.name}"?`
                      );
                      if (!confirmDelete) return;

                      try {
                        const res = await fetch(`${API_URL}/api/projects/${project.id}`, {
                          method: "DELETE",
                        });
                        if (!res.ok) throw new Error("Failed to delete project");

                        setProjects((prev) => prev.filter((p) => p.id !== project.id));
                      } catch (err) {
                        console.error("Error deleting project:", err);
                        alert("Failed to delete project");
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
              ))}

            </ul>
          ) : (
            <p style={{ color: "#aaa" }}>No projects found</p>
          )}
        </div>

        <p style={{ color: "#aaa", marginTop: "1.5rem", fontSize: "0.85rem" }}>
          Tip: Click "Create New Project" to start designing your workflow!
        </p>
      </div>
    </div>
  );
}

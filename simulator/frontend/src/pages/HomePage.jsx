import { useNavigate } from "react-router-dom";
import "../CSSstyles/HomePage.css";

export default function HomePage({ user }) {
  const navigate = useNavigate();

  // Mock recent projects
  const recentProjects = [
    { name: "Project Alpha", id: 1 },
    { name: "Project Beta", id: 2 },
    { name: "Project Gamma", id: 3 },
  ];

  return (
    <div className="home-container">
      <div className="home-card">
        {/* Welcome section */}
        <h1 className="home-title">Welcome, {user?.displayName || "User"}!</h1>
        <p className="home-subtitle">Start by creating or loading a project</p>

        {/* Action buttons */}
        <div className="home-buttons">
          <button 
            className="home-button create-btn"
            onClick={() => navigate("/create-project")}
          >
            Create New Project
          </button>
          <button 
            className="home-button load-btn"
            onClick={() => navigate("/load-project")}
          >
            Load Project
          </button>
        </div>

        {/* Recent projects */}
        <div className="recent-projects" style={{ width: "100%", textAlign: "center" }}>
          <h2 style={{ color: "#fff", marginBottom: "1rem" }}>Recent Projects</h2>
          {recentProjects.length ? (
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {recentProjects.map((project) => (
                <li
                  key={project.id}
                  onClick={() => navigate("/load-project")}
                  style={{
                    padding: "0.5rem 1rem",
                    marginBottom: "0.5rem",
                    borderRadius: "10px",
                    backgroundColor: "#3a3a3a",
                    cursor: "pointer",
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
                  {project.name}
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: "#aaa" }}>No recent projects</p>
          )}
        </div>

        {/* Footer tip */}
        <p style={{ color: "#aaa", marginTop: "1.5rem", fontSize: "0.85rem" }}>
          Tip: Click "Create New Project" to start designing your workflow!
        </p>
      </div>
    </div>
  );
}

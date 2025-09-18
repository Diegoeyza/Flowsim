import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../CSSstyles/ProcessesPage.css";

export default function Processes({ user }) {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [project, setProject] = useState(null);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await fetch(`http://localhost:4000/api/projects/${projectId}`);
        const data = await res.json();
        setProject(data);
      } catch (err) {
        console.error("Failed to fetch project:", err);
      }
    };

    if (projectId) fetchProject();
  }, [projectId]);

  return (
    <div className="process-container">
      <div className="process-card">
        <div>
          <h1 className="home-title">
            {project ? `Project ${project.name}` : "Project"}
          </h1>
          <h3 className="home-subtitle">
            Existing Processes:
          </h3>
        </div>

        {'(Listar procesos aca)'}

        <div className="process-buttons">
          <button 
            className="process-button create-btn"
            onClick={() => navigate(`/editor/${projectId}`)}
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

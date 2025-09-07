import { useNavigate } from "react-router-dom";
import "../CSSstyles/HomePage.css";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      <div className="home-card">
        <h1 className="home-title">Welcome!</h1>
        <p className="home-subtitle">Start by creating or loading a project</p>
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
      </div>
    </div>
  );
}

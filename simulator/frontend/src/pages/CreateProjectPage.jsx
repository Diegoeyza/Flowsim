import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../CSSstyles/CreateProjectPage.css";

export default function CreateProjectPage() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const navigate = useNavigate();

  /*
  const handleSubmit = (e) => {
    e.preventDefault();
    navigate("/editor", { state: { name, description } });
  };
  */

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate("/processes", { state: { name, description } });
  };

  return (
    <div className="project-container">
      <form onSubmit={handleSubmit} className="project-card">
        <h2 className="project-title">Create Project</h2>
        <input
          type="text"
          placeholder="Project Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="project-input"
          required
        />
        <textarea
          placeholder="Project Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="project-textarea"
        />
        <button type="submit" className="project-button">
          Create
        </button>
      </form>
    </div>
  );
}

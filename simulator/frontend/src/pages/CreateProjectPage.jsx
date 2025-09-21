import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../CSSstyles/CreateProjectPage.css";
import { API_URL } from "../config";

export default function CreateProjectPage({ user }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const navigate = useNavigate();

  /*
  const handleSubmit = (e) => {
    e.preventDefault();
    navigate("/editor", { state: { name, description } });
  };
  */

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (!user) throw new Error("User not logged in");

      const res = await fetch(`${API_URL}/api/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          name,
          description
        }),
      });

      const project = await res.json();

      // Navigate to processes page with the created project info
      navigate(`/processes/${project.id}`, { state: { project } });

    } catch (err) {
      console.error("Failed to create project:", err);
    }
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

import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import "../CSSstyles/ProcessesPage.css";

export default function Processes() {
    const navigate = useNavigate();
    const location = useLocation();

    return(
        <div className="process-container">
            <div className="process-card">
                <div>
                    <h1 className="home-title">{location.state?.name ? `Processes on ${location.state?.name}` : "Processes"}</h1>
                </div>

                {'(Listar procesos aca)'}

                <div className="process-buttons">
                    <button 
                        className="process-button create-btn"
                        onClick={() => navigate("/editor", location)}
                    >
                        New Process
                    </button>
                    <button 
                        className="process-button create-btn"
                        onClick={() => navigate("/elements")}
                    >
                        Elements
                    </button>
                </div>
            </div>
        </div>
    )
}
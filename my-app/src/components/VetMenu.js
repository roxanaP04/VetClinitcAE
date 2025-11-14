import React from "react";
import "../componentsStyle/VetMenu.css";
import { useNavigate } from "react-router-dom";

function VetMenu() {
    const navigate = useNavigate();

    const handleLogOut = () => {
        navigate("/");
        localStorage.clear();
    };

    const handleHome = () => {
        navigate("/mainpage");
    };

    const handleSchedule = () => {
        navigate("/vetschedule");
    };

    const handleClients = () => {
        navigate("/vetclients");
    }

    const handleStatistics = () => {
        navigate("/vetstatistics");
    }

    const handleMedicalReports = () => {
        navigate("/vetmedicalreports");
    }

    return (
        <div className="vet-menu-container">
            <div className="vet-menu-header">
                <h1>Menu</h1>
            </div>
            <div className="vet-menu-options">
                <button id="home" className="vet-menu-option nav-btn" onClick={handleHome}>Home</button>
                <button className="vet-menu-option nav-btn" onClick={handleSchedule}>Schedule</button>
                <button className="vet-menu-option nav-btn" onClick={handleMedicalReports}>Medical Reports</button>
                <button className="vet-menu-option nav-btn" onClick={handleClients}>Clients</button>
                <button className="vet-menu-option nav-btn" onClick={handleStatistics}>Statistics</button>
                <button className="vet-menu-option nav-btn" onClick={handleLogOut}>Log out</button>
            </div>
        </div>
    
    );
}

export default VetMenu;
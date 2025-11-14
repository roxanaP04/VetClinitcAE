import React from "react";
import "../componentsStyle/Menu.css";
import { useNavigate } from 'react-router-dom';

function Menu() {

    const navigate = useNavigate();


    const handleHome = () => {
        navigate("/mainpage");
    }

    const handleVetServices = () => {
        navigate("/services");
    }

    const handlePetProfiles = () => {
        navigate('/petprofiles'); 
    }

    const handlePastAppointments = () => {
        navigate("/pastappointments");
    }

    const handleAppointments = () => {
        navigate("/appointments");
    }

    const handleLogOut = () => {
        navigate("/");
        localStorage.clear();
    }


    return (
        <header className="menu-header">
            <div className="menu-nav">
                <button className="nav-btn" id="home" onClick={handleHome}>Home</button>
                <button className="nav-btn" onClick={handleVetServices}>Vet Services</button>
                <button className="nav-btn" onClick={handlePetProfiles}>Pet's Profiles</button>
                <button className="nav-btn" onClick={handleAppointments}>Appointments</button>
                <button className="nav-btn" onClick={handlePastAppointments}>Past Appointments</button>
                <button className="nav-btn" onClick={handleLogOut}>Log Out</button>
            </div>
        </header>
    );
}

export default Menu;
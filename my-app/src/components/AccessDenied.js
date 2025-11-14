import React from 'react';
import { useNavigate } from 'react-router-dom';
import "../componentsStyle/AccessDenied.css";

function AccessDenied() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    return (
        <div className="access-denied">
            <h1>Access Denied</h1>
            <h3>You do not have permission to access this page.</h3>
            <h3>Please log in again</h3>
            <button onClick={handleLogout}>Go to log in</button>
        </div>
    );

}

export default AccessDenied;
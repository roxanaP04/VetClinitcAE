import React, {useEffect, useState } from "react";
import "../componentsStyle/AdminClients.css";
import VetPetPopUp from "./VetPetPopUp";
import { useNavigate } from "react-router-dom";

function AdminClients() {
    const [clients, setClients] = useState([]);
    const [selectedOwner, setSelectedOwner] = useState(null);
    const navigate= useNavigate();

    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchClients = async () => {
            try {
                const response = await fetch('http://localhost:8001/users/user', {
                    headers: {
                        'Content-Type': 'application/json',
                        'x-access-token': token
                    }
                
                });
                const clientsData = await response.json();
                const petOwners = clientsData.filter(client => client.isvet === false && client.isadmin === false && client.hasaccess === true);
                setClients(petOwners);
            } catch (error) {
                console.error('Failed to fetch clients:', error);
            }
        };

        fetchClients();
    }, []);

    const handleSeePets = (client) => {
        setSelectedOwner(client); 
    };

    const handleCloseModal = () => {
        setSelectedOwner(null); 
    };

    const handleBack = () =>{
        navigate('/adminmainpage');
    }

    return (
        <div className="admin-layout">
            <div className="admin-clients-container">
                <div className="admin-clients-header">
                    <h2>Pet owners:</h2>
                    <button className="back" onClick={handleBack}>Back</button>
                </div>
                {clients.map((client, index) => (
                    <div key={index} className="admin-clients-card">
                        <div className="admin-clients-info">
                            <p>Name: {client.name}</p>
                            <p>Phone: {client.phone}</p>
                            <p>Email: {client.email}</p>
                            <p>Address: {client.address}</p>
                        </div>
                        <div className="admin-clients-btn">
                            <button className="admin-clients-btn-b" onClick={() => handleSeePets(client)}>See pets</button>
                        </div>
                    </div>
                ))}
            </div>
            {selectedOwner && (
                <VetPetPopUp owner={selectedOwner} onClose={handleCloseModal} />
            )}
        </div>
    );


}

export default AdminClients;
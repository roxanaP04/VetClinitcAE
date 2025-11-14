import React, { useEffect, useState } from "react";
import "../componentsStyle/AdminClients.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function AdminVets() {
    const [vets, setVets] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchVets = async () => {
            try {
                const response = await axios.get('http://localhost:8001/users/user', {
                    headers: {
                        'Content-Type': 'application/json',
                        'x-access-token': localStorage.getItem("token")
                    }
                });
                const vetsData = response.data.filter(vet => vet.isvet === true && vet.hasaccess === true);
                setVets(vetsData);
                console.log(vetsData);
                localStorage.setItem("vets", JSON.stringify(vetsData));
            } catch (error) {
                console.error('Failed to fetch vets:', error);
            }
        };

        fetchVets();
    }, []);

    const handleBack = () =>{
        navigate('/adminmainpage');
    }
   
    const handleSeeSchedule = (vet) => {
        localStorage.setItem("vet", JSON.stringify(vet));
        navigate('/adminseeschedule');
    }

    return(
        <div className="admin-layout">
            <div className="admin-clients-container">
                <div className="admin-clients-header">
                    <h2>Vets:</h2>
                    <button className="back" onClick={handleBack}>Back</button>
                </div>
                {vets.map((vet, index) => (
                <div key={index} className="admin-clients-card">
                    <div className="admin-clients-info">
                        <p>Name: {vet.name}</p>
                        <p>Phone: {vet.phone}</p>
                        <p>Email: {vet.email}</p>
                        <p>Address: {vet.address}</p>
                    </div>
                    <div className="admin-vet-buttons">
                        <button className="admin-clients-btn-b" onClick={() => handleSeeSchedule(vet)}>See schedule</button>
                    </div>
                </div>
            ))}
            </div>
        </div>
    );
}

export default AdminVets;

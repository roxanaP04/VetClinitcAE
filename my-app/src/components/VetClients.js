import React, { useState, useEffect } from "react";
import "../componentsStyle/VetClients.css";
import VetMenu from "./VetMenu";
import VetPetPopUp from "./VetPetPopUp";

function VetClients() {
    const [clients, setClients] = useState([]);
    const [selectedOwner, setSelectedOwner] = useState(null);

    const vet = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchClientsPerVet = async () => {
            let vetId;
            try {
                const response = await fetch(`http://localhost:8001/vets/vet/user/${vet.user_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                const vetData = await response.json();
                vetId = vetData.vet_id;
            } catch (error) {
                console.error('Error fetching vet data:', error);
                return;
            }
            //console.log("Vet ID:", vetId);

            //get the consultations for the vet
            try{
                const response = await fetch(`http://localhost:8001/consultations/consultation/vet/${vetId}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const consultationsData = await response.json();
                //console.log("Consultations Data:", consultationsData);

                const petsArray = consultationsData
                    .map(consultation => consultation.pet_id)
                    .filter((pet_id, index, self) => self.indexOf(pet_id) === index);

                //console.log("Pets Array:", petsArray);

                let allPetData = [];

                for(let i = 0; i < petsArray.length; i++){
                    const response = await fetch(`http://localhost:8001/pets/pet/pet/${petsArray[i]}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    const petData = await response.json();
                    allPetData.push(petData);
                }

                //console.log("All Pet Data:", allPetData);

                const clientsArray = allPetData.map(pet => pet.client_id).filter((client_id, index, self) => self.indexOf(client_id) === index);
                //console.log("Clients Array:", clientsArray);

                let allClientData = [];

                for(let i = 0; i < clientsArray.length; i++){
                    const response = await fetch(`http://localhost:8001/clients/client/client/${clientsArray[i]}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    const clientData = await response.json();
                    allClientData.push(clientData);
                }

                //console.log("All Client Data:", allClientData);

                //find in the users table the user data for each client
                let allUserData = [];

                for(let i = 0; i < allClientData.length; i++){
                    const response = await fetch(`http://localhost:8001/users/user/${allClientData[i].user_id}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    const userData = await response.json();
                    allUserData.push(userData);
                }

                console.log("All User Data:", allUserData);
                setClients(allUserData);
            }
            catch (error) {
                console.error('Error fetching consultations data:', error);
                return;
            }

        };
        fetchClientsPerVet();

    }, []);

    const handleSeePets = (client) => {
        setSelectedOwner(client); 
    };

    const handleCloseModal = () => {
        setSelectedOwner(null); 
    };

    return (
        <div className="vet-layout">
            <div className="vetmenu">
                <VetMenu />
            </div>
            <div className="vet-clients-container">
                <div className="vet-clients-header">
                    <h2>Pet owners:</h2>
                </div>
                {clients.map((client, index) => (
                    <div key={index} className="vet-clients-card">
                        <div className="vet-clients-info">
                            <p>Name: {client.name}</p>
                            <p>Phone: {client.phone}</p>
                            <p>Email: {client.email}</p>
                            <p>Address: {client.address}</p>
                        </div>
                        <div className="vet-clients-btn">
                            <button className="vet-clients-btn-b" onClick={() => handleSeePets(client)}>See pets</button>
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

export default VetClients;

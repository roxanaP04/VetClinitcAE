import React, { useEffect, useState } from "react";
import "../componentsStyle/VetSeeDetails.css";

function VetSeeDetails({ appointment, onClose }) {
    const [pet, setPet] = useState({});
    const [client, setClient] = useState({});

    const token = localStorage.getItem("token");
  
    useEffect(() => {
      const fetchDetails = async () => {
        try {
          const petResponse = await fetch(`http://localhost:8001/pets/pet/pet/${appointment.pet_id}`, {
            headers: {
              'x-access-token': token
            }
          });
          const petData = await petResponse.json();
          setPet(petData);
  
          const clientResponse = await fetch(`http://localhost:8001/clients/client/client/${petData.client_id}`, {
            headers: {
              'x-access-token': token
            }
          });
          const clientData = await clientResponse.json();
          console.log(clientData);

          const userResponse = await fetch(`http://localhost:8001/users/user/${clientData.user_id}`, {
            headers: {
              'x-access-token': token
            }
          });  
          const userData = await userResponse.json();
          console.log(userData);
          setClient(userData);
  
        } catch (error) {
          console.error("Failed to fetch details:", error);
        }
      };
  
      fetchDetails();
    }, [appointment]);
  
    return (
      <div className="vet-see-details-modal">
        <div className="vet-see-details-container">
          <div className="vet-see-details-header">
            <h2>Appointment details</h2>
          </div>
          <div className="vet-see-details-client">
            <h3>Owner:</h3>
            <p>Name: {client.name}</p>
            <p>Phone: {client.phone}</p>
            <p>Email: {client.email}</p>
          </div>
          <div className="vet-see-details-pet">
            <h3>Pet:</h3>
            <p>Name: {pet.name}</p>
            <p>Age: {pet.age}</p>
            <p>Species:{pet.species}</p>
            <p>Breed: {pet.breed}</p>
            <p>Gender: {pet.sex}</p>
          </div>
          <div className="vet-see-details-buttons">
            <button className="vet-see-details-btn" onClick={onClose}>Back</button>
          </div>
        </div>
      </div>
    );
  }
  

  
export default VetSeeDetails;
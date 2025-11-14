import React, { useEffect, useState } from "react";
import "../componentsStyle/VetSchedulePopUp.css";

function VetSchedulePopUp({ appointment, onClose }) {
    const [clientData, setClientData] = useState(null);
    const [photoUrl, setPhotoUrl] = useState(null);
    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchClientData = async () => {
            try {
                const response = await fetch(`http://localhost:8001/clients/client/client/${appointment.pet.client_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const clientData = await response.json();

                const responseWithUser = await fetch(`http://localhost:8001/users/user/${clientData.user_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                const userData = await responseWithUser.json();

                setClientData(userData);
            } catch (error) {
                console.error('Error fetching client data:', error);
            }
        };

        fetchClientData();
    }, [appointment.pet.client_id, token]);

    useEffect(() => {
        const fetchPhotoData = async () => {
            try {
                const photoBlob = await fetchPhoto(appointment.pet.pet_id);
                if (photoBlob) {
                    const photoUrl = URL.createObjectURL(photoBlob);
                    setPhotoUrl(photoUrl);
                }
            } catch (error) {
                console.error('Error fetching photo:', error);
            }
        };

        fetchPhotoData();
    }, [appointment.pet.pet_id, token]);

    const fetchPhoto = async (petId) => {
        try {
            const response = await fetch(`http://localhost:8001/photos/photo/${petId}`, {
                responseType: "blob",
                headers: {
                    "Content-Type": "application/json",
                    "x-access-token": token,
                },
            });

            if (!response.ok) {
                throw new Error(`Server responded with status ${response.status}`);
            }

            return await response.blob();
        } catch (error) {
            console.error("Error fetching photo:", error);
            return null;
        }
    };

    if (!clientData) {
        return (
            <>
                <div className="vet-schedule-popup-backdrop" />
                <div className="vet-schedule-popup">
                    <div className="vet-schedule-popup-container">
                        <div className="vet-schedule-popup-header">
                            <h2>Loading...</h2>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <div className="vet-schedule-popup-backdrop" />
            <div className="vet-schedule-popup">
                <div className="vet-schedule-popup-container">
                    <div className="vet-schedule-popup-buttons">
                        <button onClick={onClose}>X Close</button>
                    </div>
                    <div className="vet-schedule-popup-header">
                        <h2>Appointment details</h2>
                    </div>
                    <div className="vet-schedule-popup-details">
                        <p>Service: {appointment.service.servicename}</p>
                        <p>Time: {appointment.starting_hours}</p>
                        <p>Client: {clientData.name}</p>
                        <div className="pet-card">
                            <div className="pet-image">
                                {photoUrl ? (
                                    <img src={photoUrl} alt="Pet" style={{ height: '200px', width: '250px' }} />
                                ) : (
                                    <div>No Image Available</div>
                                )}
                            </div>
                            <p>Name: {appointment.pet.name}</p>
                            <p>Age: {appointment.pet.age}</p>
                            <p>Species: {appointment.pet.species}</p>
                            <p>Breed: {appointment.pet.breed}</p>
                            <p>Gender: {appointment.pet.sex}</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default VetSchedulePopUp;

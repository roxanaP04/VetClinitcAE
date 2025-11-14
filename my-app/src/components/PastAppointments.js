import React , {useState, useEffect} from "react";
import "../componentsStyle/Appointments.css";
import Menu from "./Menu";
import backgroundImage from "../images/petsBack.jpg";
import axios from 'axios';

function PastAppointments() {
    const [appointments, setAppointments] = useState([]);

    const user = JSON.parse(localStorage.getItem("user"));
    const pets = JSON.parse(localStorage.getItem("pets"));
    const token = localStorage.getItem("token");    


    useEffect(() => { 
            const fetchAppointments = async () => { 
        let clientId;
        try {
            const response = await axios.get(`http://localhost:8001/clients/client/user/${user.user_id}`, {
                headers: {
                    'x-access-token': token
                }
            });
            clientId = response.data.client_id;
        } catch (error) {
            console.error('Error fetching client data:', error);
            return;
        }

        const clientPets = (pets || []).filter(pet => pet.client_id === clientId);

        try {
            const appointmentsWithDetails = await Promise.all(clientPets.map(async (pet) => {

                try {
                    const response = await fetch(`http://localhost:8001/consultations/consultation/pet/${pet.pet_id}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    let appointments = await response.json();

                    const currentDate = new Date(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate(), 23, 59, 59));
                    const firstDayOfMonth = new Date(Date.UTC(currentDate.getUTCFullYear(), currentDate.getUTCMonth(), 1));
                    appointments = appointments.filter(appointment => {
                        const appointmentDate = new Date(appointment.date);
                        return appointmentDate >= firstDayOfMonth && appointmentDate <= currentDate;
                    });

                    return Promise.all(appointments.map(async (appointment) => {
                        const serviceRes = await fetch(`http://localhost:8001/services/service/${appointment.service_id}`, {
                            headers: {
                                'x-access-token': token
                            }
                        });
                        const vetRes = await fetch(`http://localhost:8001/vets/vet/${appointment.vet_id}`, {
                            headers: {
                                'x-access-token': token
                            }
                        });

                        if (!serviceRes.ok || !vetRes.ok) {
                            throw new Error(`HTTP error! Service status: ${serviceRes.status}, Vet status: ${vetRes.status}`);
                        }

                        const service = await serviceRes.json();
                        const vet = await vetRes.json();

                        const userVetRes = await fetch(`http://localhost:8001/users/user/${vet.user_id}`, {
                            headers: {
                                'x-access-token': token
                            }
                        });
                        if (!userVetRes.ok) {
                            throw new Error(`HTTP error! User status: ${userVetRes.status}`);
                        }

                        const userVet = await userVetRes.json();

                        return { 
                            ...appointment, 
                            servicename: service.servicename,
                            petname: pet.name,
                            vetname: userVet.name
                        };
                    }));
                } catch (error) {
                    console.error(`Error fetching appointments for pet ${pet.pet_id}:`, error);
                    return [];
                }
            }));

            setAppointments(appointmentsWithDetails.flat());
        } catch (error) {
            console.error('Error fetching pets:', error);
        }
    };

        fetchAppointments();
    }, []);
  
    return (
    <div className="appointments-container" style={{ backgroundImage: `url(${backgroundImage})`, backgroundSize: 'cover', backgroundPosition: 'center', height: '200vh' }}>
        <div className="menu">
            <Menu />
        </div>
        <div className="appointments-content">
            {appointments.length > 0 ? (
                appointments.map((appointment, index) => (
                    <div key={index} className="appointments-card">
                        <div className="appointments-title">
                            <h1>Past appointment:</h1>
                            <p>{appointment.petname}</p> 
                        </div>
                        <div className="appointments-info">
                            <p>Service: {appointment.servicename}</p>
                            <p>Vet: {appointment.vetname}</p> 
                            <p>Date: {appointment.date}</p>
                            <p>Time: {appointment.hour}</p>
                        </div>
                    </div>
                ))
            ) : (
                <h2><small>No past appointments from this month</small></h2>
            )}
        </div>
    </div>
);
}

export default PastAppointments;
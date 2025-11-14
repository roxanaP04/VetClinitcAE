import React, { useState, useEffect } from "react";
import "../componentsStyle/Appointments.css";
import Menu from "./Menu";
import backgroundImage from "../images/petsBack.jpg";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Appointments() {
    const navigate = useNavigate();

    const [appointments, setAppointments] = useState([]);
    const [search, setSearch] = useState('');

    const user = JSON.parse(localStorage.getItem("user"));
    const pets = JSON.parse(localStorage.getItem("pets"));
    const token = localStorage.getItem("token");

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
        //console.log(clientPets);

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
                    //console.log(appointments);

                    const currentDate = new Date();
                    currentDate.setHours(0, 0, 0, 0); 
                    appointments = appointments.filter(appointment => new Date(appointment.date) >= currentDate);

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


    useEffect(() => {
        fetchAppointments();
    }, []);


   const handleDelete = async (consultation_id) => {
        try {
            const responseConsultation = await fetch(`http://localhost:8001/consultations/consultation/delete/${consultation_id}`, {
                headers: {
                    'x-access-token': token
                },  
                method: 'DELETE',
            });
            const responseSchedule = await fetch(`http://localhost:8001/schedules/schedule/delete/${consultation_id}`, {
                headers: {
                    'x-access-token': token
                },
                method: 'DELETE'
            });

            if (!responseConsultation.ok || !responseSchedule.ok) {
                throw new Error(`HTTP error! Consultation status: ${responseConsultation.status}, Schedule status: ${responseSchedule.status}`);
            }

            setAppointments(prevAppointments => prevAppointments.filter(appointment => appointment.consultation_id !== consultation_id));
        } catch (error) {
            console.error('Error deleting appointment:', error);
        }
    };
    

    const handleEdit = (appointment) => {
        localStorage.setItem("appointment", JSON.stringify(appointment));
        navigate('/editappointment');
    }

    const handleSearch = (event) => {
        setSearch(event.target.value);
        const filteredAppointments = appointments.filter(appointment => appointment.petname.includes(event.target.value));
        setAppointments(filteredAppointments);
    }


    const handleBack = () => {
        setSearch('');
        fetchAppointments();
    }
        

    return (
        <div className="appointments-container" style={{ backgroundImage: `url(${backgroundImage})`, backgroundSize: 'cover', backgroundPosition: 'center', height: '200vh' }}>
            <div className="menu">
                <Menu />
            </div>
            <div className="search-bar">
                <p>Fill pet name:  </p>
                <input 
                    type="text" 
                    placeholder="Search.."
                    onChange={handleSearch}
                    value={search}
                ></input>
                <button className="search-back-btn" onClick={handleBack}>Back</button>
            </div>
            <div className="appointments-content">
                {appointments.length > 0 ? (
                    appointments.map((appointment, index) => (
                        <div key={index} className="appointments-card">
                            <div className="appointments-title">
                                <h1>Appointment for:</h1>
                                <p>{appointment.petname}</p> 
                            </div>
                            <div className="appointments-info">
                                <p>Service: {appointment.servicename}</p>
                                <p>Vet: {appointment.vetname}</p> 
                                <p>Date: {appointment.date}</p>
                                <p>Time: {appointment.hour}</p>
                                <p style={{ color: appointment.isconfirmed ? 'green' : 'red' }}>Status: {appointment.isconfirmed ? 'Confirmed' : 'Not Confirmed'}</p>
                            </div>
                            <div className="appointments-btn">
                                <button className="btn reschedule-btn" onClick={() => handleEdit(appointment)}>Reschedule</button>
                                <button className="btn cancel-btn" onClick={() => handleDelete(appointment.consultation_id)}>Cancel</button>
                            </div>
                        </div>
                    ))
                ) : (
                    <h2><small>No appointments found</small></h2>
                )}
            </div>
        </div>
    );
}

export default Appointments;

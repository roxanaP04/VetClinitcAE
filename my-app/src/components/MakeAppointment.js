import React, { useState, useEffect } from "react";
import "../componentsStyle/MakeAppointment.css";
import { useNavigate } from "react-router-dom";
import ReactCalendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import axios from 'axios';

function MakeAppointment() { 
    const [services, setServices] = useState([]);
    const [pets, setPet] = useState([]);
    const [uservets, setUserVets] = useState([]);
    const [selectedDate, setSelectedDate] = useState(null);
    const [availableTimes] = useState(["9:30", "10:10", "10:50", "11:30", "12:10", "12:50", "13:30", "14:10", "14:50", "15:30", "16:10", "16:50", "17:30", "18:10", "18:50", "19:30", "20:10", "20:50", "21:30"]);
    const [selectedTime, setSelectedTime] = useState(null); 
    const [disabledTimes, setDisabledTimes] = useState([]); 
    const user = JSON.parse(localStorage.getItem("user"));
    const navigate = useNavigate();

    const token = localStorage.getItem("token");

    const today = new Date();
    today.setHours(0, 0, 0, 0);
        

    const fetchServices = async () => {
        try {
            const response = await fetch('http://localhost:8001/services/service', {
                headers: {
                    'x-access-token': token
                }
            });
            const data = await response.json();
            setServices(data);
        } catch (error) {
            console.error('Error fetching services:', error);
        }
    };

    useEffect(() => {
        const fetchClientAndPet = async () => {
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

            if(clientId) {
                try {
                    const response = await fetch(`http://localhost:8001/pets/pet/${clientId}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    const data = await response.json();
                    setPet(data);
                } catch (error) {
                    console.error('Error fetching pet:', error);
                }
            }
        };

        fetchClientAndPet();
    }, [user.user_id]); 

    const fetchUserVets = async () => {
        try {
            const response = await fetch('http://localhost:8001/vets/vet', {
                headers: {
                    'x-access-token': token
                }
            });
            const vets = await response.json();
            //console.log('Vets:', vets);
            const vetsWithUserDetails = await Promise.all(vets.map(async vet => {
                const userResponse = await fetch(`http://localhost:8001/users/user/${vet.user_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                const userData = await userResponse.json();
                //console.log('User data:', userData);
                return { ...vet, userName: userData.name };
            }));
            setUserVets(vetsWithUserDetails);
            console.log('User vets:', vetsWithUserDetails);
        } catch (error) {
            console.error('Error fetching vets:', error);
        }
    };
    

    const handleCreateAppointment = async () => {
        if(selectedDate && selectedTime) {
            const petId = document.querySelector('select').value;
            const vetId = document.querySelectorAll('select')[1].value;
            const serviceId = document.querySelectorAll('select')[2].value;
            console.log('Pet ID:', petId);
            console.log('Vet ID:', vetId);
            console.log('Service ID:', serviceId);
    
            try {
                const formattedDate = selectedDate.toLocaleDateString('en-CA', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit'
                });
                console.log('Formatted date:', formattedDate);
                const response = await fetch('http://localhost:8001/consultations/consultation/add', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-access-token': token
                    },
                    body: JSON.stringify({
                        date: formattedDate,
                        hour: selectedTime,
                        vet_id: parseInt(vetId),
                        pet_id: parseInt(petId),
                        service_id: parseInt(serviceId),
                        isconfirmed: false,
                        hasreport: false
                    })
                });
                
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                console.log('Appointment created:', data);

                const scheduleResponse = await fetch('http://localhost:8001/schedules/schedule/add', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json', 
                        'x-access-token': token
                    },
                    body: JSON.stringify({
                        day: selectedDate,
                        starting_hours: selectedTime,
                        is_busy: true,
                        vet_id: vetId,
                        consultation_id: data.consultation_id 
                    })
                });

                if (!scheduleResponse.ok) {
                    throw new Error(`HTTP error! status: ${scheduleResponse.status}`);
                }

                const scheduleData = await scheduleResponse.json();
                console.log('Schedule updated:', scheduleData);

                navigate("/appointments");

            } catch (error) {
                console.error('Error creating appointment:', error);
            }
        }
    };

    useEffect(() => {
        fetchUserVets();
        fetchServices();
    }, []);

    const handleHoursChange = async () => {
        const vetId = document.querySelectorAll('select')[1].value;
        if (vetId && selectedDate) {
            try {
                const response = await fetch(`http://localhost:8001/schedules/schedule/vet/${vetId}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                const schedules = await response.json();
                console.log('Schedules:', schedules);
    
                const selectedDateFormatted = new Date(selectedDate).toLocaleDateString('en-CA');
                const bookedSchedules = schedules.filter(schedule => schedule.day === selectedDateFormatted);
                console.log('Booked schedules:', bookedSchedules);
    
                const bookedTimes = bookedSchedules.map(schedule => schedule.starting_hours.substring(0, 5));
                console.log('Booked times:', bookedTimes);
    
                setDisabledTimes(bookedTimes);
            } catch (error) {
                console.error('Error fetching schedules:', error);
            }
        }
    };
    
    useEffect(() => {
        handleHoursChange();
    }, [selectedDate]); 

    const handleDateChange = (value) => {
        setSelectedDate(value);
    };

    const handleTimeSelect = (time) => {
        setSelectedTime(time);
    };

    const handleHome = () => {
        navigate("/mainPage");
    };

    return (
        <div className="make-appointment-container">
            <div className="make-appointment-title">
                <h1>Book Appointment</h1>
            </div>
            <div className="make-appointment-form">
                <div className="left-column">
                    <div className="make-appointment-imputs">
                        <div className="form-group">
                            <select>
                                <option value="0">Select Pet</option>
                                {pets.map((pet, index) => (
                                    <option key={index} value={pet.pet_id}>{pet.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <select>
                                <option value="0">Select Vet</option>
                                {uservets.map((uservet, index) => (
                                    <option key={index} value={uservet.vet_id}>{uservet.userName}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <select>
                                <option value="0">Select Service</option>
                                {services.map((service, index) => (
                                    <option key={index} value={service.service_id}>{service.servicename}</option>
                                ))}
                            </select>
                        </div>
                        <div className="appointment-info-hours">
                            <h3>Available: </h3>
                            <h3>Unavailable: </h3>
                        </div>
                        <div className="selected-date">
                            <h3>Select hour:</h3>
                            {selectedDate && (
                                <div className="available-times">
                                    {availableTimes.map((time, index) => {
                                        const now = new Date();

                                        if (selectedDate) {
                                            const selectedDateObj = new Date(selectedDate);
                                            const isToday = now.toDateString() === selectedDateObj.toDateString();
                                            const currentHour = now.getHours();
                                            const timeHour = parseInt(time.split(':')[0]);
                                            const isPast = isToday && timeHour < currentHour;

                                            return (
                                                <button 
                                                    key={index} 
                                                    className={`time-btn ${selectedTime === time ? 'selected' : ''} ${disabledTimes.includes(time) ? 'disabled' : ''} ${isPast ? 'disabled' : ''}`} 
                                                    onClick={() => !disabledTimes.includes(time) && !isPast && handleTimeSelect(time)}
                                                    disabled={disabledTimes.includes(time) || isPast}
                                                >
                                                    {time}
                                                </button>
                                            );
                                        }
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <div className="right-column">
                    <div className="date-time-picker">
                    <ReactCalendar 
                            onChange={handleDateChange}
                            minDate={today}
                        />
                    </div>
                </div>
            </div>
            <div className="make-appointment-buttons">
                <button className="cancel-btn" onClick={handleHome}>Home</button>
                <button className="book-now-btn" onClick={handleCreateAppointment}>Book Now</button>
            </div>
        </div>
    );
}

export default MakeAppointment;
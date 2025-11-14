import React, {useState, useEffect} from "react";
import '../componentsStyle/EditAppointment.css';
import { useNavigate } from 'react-router-dom';
import ReactCalendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

function EditAppointment() {

    const appointment = JSON.parse(localStorage.getItem("appointment"));

    const navigate = useNavigate();
    const [selectedDate, setSelectedDate] = useState(appointment ? new Date(appointment.date) : new Date()); 
    const [availableTimes] = useState(["9:30", "10:10", "10:50", "11:30", "12:10", "12:50", "13:30", "14:10", "14:50", "15:30", "16:10", "16:50", "17:30", "18:10", "18:50", "19:30", "20:10", "20:50", "21:30"]);
    const [selectedTime, setSelectedTime] = useState(appointment ? appointment.hour : "");
    const [disabledTimes, setDisabledTimes] = useState([]);

    const token = localStorage.getItem("token");

    const today = new Date();
    today.setHours(0, 0, 0, 0);


    const handleReschedule = async () => {
        try {
            const response = await fetch(`http://localhost:8001/consultations/consultation/update/${appointment ? appointment.consultation_id : ''}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-access-token': token,
                },
                body: JSON.stringify({
                    date: selectedDate.toISOString(),
                    hour: selectedTime
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }


            const scheduleResponse = await fetch(`http://localhost:8001/schedules/schedule/update/${appointment ? appointment.consultation_id : ''}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-access-token': token,
                },
                body: JSON.stringify({
                    day: selectedDate.toISOString(),
                    starting_hours: selectedTime
                })
            });

            if (!scheduleResponse.ok) {
                throw new Error(`HTTP error! status: ${scheduleResponse.status}`);
            }

            const data = await response.json();
            console.log(data);

            navigate("/appointments");
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleHoursChange = async () => {
            try {
                const response = await fetch(`http://localhost:8001/schedules/schedule/vet/${appointment ? appointment.vet_id : ''}`,{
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

    };
    
    useEffect(() => {
        handleHoursChange();
    }, [selectedDate]); 

    const handleCancel = () => {
        navigate('/appointments');
    };

    const handleDateChange = (date) => {
        setSelectedDate(date);
    }

    const handleTimeSelect = (time) => {
        setSelectedTime(time);
    }

    return(
        <div className="edit-appointment-container">
            <div className="edit-appointment-left">
                <div className="edit-appointment-title">
                    <h2>Reschedule Appointment</h2>
                    <h3>Date: {selectedDate.toLocaleDateString()}</h3>
                    <h3>Time: {selectedTime}</h3>
                </div>
            </div>
            <div className="edit-appointment-right">
                <div className="appointment-info-hours">
                    <h3>Available hours: </h3>
                    <h3>Unavailable hours: </h3>
                </div>
                <div className="edit-appointment-form">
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
                    <div className="date-time-picker">
                        <ReactCalendar 
                                onChange={handleDateChange}
                                minDate={today}
                        />
                    </div>
                </div>
            </div>
            <div className="edit-appointment-btn">
                <button className="cancel-btn" onClick={handleCancel}>Cancel</button>
                <button className="save-btn" onClick={handleReschedule}>Reschedule</button>
            </div>
        </div>
    );

}

export default EditAppointment;
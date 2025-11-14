import React, { useEffect, useState } from 'react';
import '../componentsStyle/VetSchedule.css';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';
import VetSchedulePopUp from './VetSchedulePopUp';

function AdminSeeSchedule() {
    const localizer = momentLocalizer(moment);
    const vet = JSON.parse(localStorage.getItem("vet")); 
    const [schedule, setSchedule] = useState([]);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const navigate = useNavigate();

    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchSchedule = async () => {
            if (!vet.user_id) {
                console.error('No user ID available.');
                return;
            }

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

            try {
                const response = await fetch(`http://localhost:8001/schedules/schedule/vet/${vetId}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const scheduleData = await response.json();
                console.log("Initial Schedule Data:", scheduleData);

                const scheduleWithConsultationAndServiceAndPet = await Promise.all(scheduleData.map(async (schedule) => {
                    const consultationResponse = await fetch(`http://localhost:8001/consultations/consultation/${schedule.consultation_id}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    const consultation = await consultationResponse.json();
                    const serviceResponse = await fetch(`http://localhost:8001/services/service/${consultation.service_id}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    const service = await serviceResponse.json();
                    const petResponse = await fetch(`http://localhost:8001/pets/pet/pet/${consultation.pet_id}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    const pet = await petResponse.json();

                    return {
                        ...schedule,
                        consultation,
                        service,
                        pet
                    };
                }));

                setSchedule(scheduleWithConsultationAndServiceAndPet);
            } catch (error) {
                console.error('Error fetching schedule:', error);
            }
        };

        fetchSchedule();
    }, [vet.user_id]);

    const events = schedule.map(event => {
        const dateTimeStart = `${event.day}T${event.starting_hours}`;
        const start = new Date(dateTimeStart);
        const end = new Date(start.getTime() + 40 * 60 * 1000); 

        return {
            title: `${event.service.servicename} with Pet: ${event.pet.name}`,
            start: start,
            end: end,
            allDay: false,
            appointment: event
        };
    });

    const handleEventClick = (event) => {
        setSelectedAppointment(event.appointment);
    };

    const handleBack = () => {
        navigate('/adminvets');
    }

    const handleClosePopup = () => {
        setSelectedAppointment(null);
    };

    return (
        <div className="vet-schedule-container-admin">
            <div className="vet-schedule-header-admin">
                <h3><small>{vet.name}'s Schedule:</small></h3>
                <button className="back" onClick={handleBack}>Back</button>
            </div>
            <div className="vet-schedule-caledar-admin">
                <Calendar
                    localizer={localizer}
                    events={events}
                    startAccessor="start"
                    endAccessor="end"
                    style={{ height: '100vh', width: 'calc(100% - 60px)' }}
                    onSelectEvent={handleEventClick}
                />
            </div>
            {selectedAppointment && (
                <VetSchedulePopUp
                    appointment={selectedAppointment}
                    onClose={handleClosePopup}
                />
            )}
        </div>
    );
}

export default AdminSeeSchedule;

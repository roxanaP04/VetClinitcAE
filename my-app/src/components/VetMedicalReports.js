import React, { useState, useEffect } from "react";
import "../componentsStyle/VetMedicalReports.css";
import VetMenu from './VetMenu';

function VetMedicalReports() {
    const [pastappointments, setPastAppointments] = useState([]);
    const [pastreports, setPastReports] = useState([]); 
    const [reports, setReports] = useState({});
    const token = localStorage.getItem("token");
    const vet = JSON.parse(localStorage.getItem("user"));

    const [showPastReports, setShowPastReports] = useState(false);

    const handleButtonClick = () => {
        setShowPastReports(!showPastReports);
    }

    useEffect(() => {
        const fetchPastAppointmentsThisMonth = async () => {
            try {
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

                const response = await fetch(`http://localhost:8001/consultations/consultation/vet/${vetId}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const appointments = await response.json();
                
                const today = new Date();
                const thisMonth = today.getMonth();
                const pastAppointmentsThisMonth = appointments.filter(appointment => {
                    const appointmentDate = new Date(appointment.date);
                    return appointmentDate.getMonth() === thisMonth && appointmentDate < today && !appointment.report;
                });


                const pastAppointmentsWithNoReport = pastAppointmentsThisMonth.filter(appointment => !appointment.hasreport);

                const pastAppointmentsWithServiceAndPet = await Promise.all(pastAppointmentsWithNoReport.map(async (appointment) => {
                    const serviceResponse = await fetch(`http://localhost:8001/services/service/${appointment.service_id}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    const service = await serviceResponse.json();
                    const petResponse = await fetch(`http://localhost:8001/pets/pet/pet/${appointment.pet_id}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    const pet = await petResponse.json();
                    return { ...appointment, service_id: service.servicename, pet_name: pet.name };
                }));
                setPastAppointments(pastAppointmentsWithServiceAndPet);
            }
            catch (error) {
                console.error('Error fetching past appointments:', error);
            }
        }
        fetchPastAppointmentsThisMonth();
    }, [vet.user_id, token]);

    const handleReportChange = (event, appointmentId) => {
        const { value } = event.target;
        setReports(prevReports => ({
            ...prevReports,
            [appointmentId]: value
        }));
    };

    const handleReportSubmit = async (appointment) => {
        const report = reports[appointment.consultation_id];
        if (!report) {
            alert('Please enter a report before submitting.');
            return;
        }

        try {
            const responseVet = await fetch(`http://localhost:8001/vets/vet/user/${vet.user_id}`, {
                headers: {
                    'x-access-token': token
                }
            });
            const vetData = await responseVet.json();
            const vetId = vetData.vet_id;

            const response = await fetch('http://localhost:8001/records/record/add', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-access-token': token
                },
                body: JSON.stringify({
                    report: report,
                    consultation_id: appointment.consultation_id,
                    vet_id: vetId,
                    pet_id: appointment.pet_id
                })
            });

            if (!response.ok) {
                throw new Error(`Failed to add medical report for appointment ID: ${appointment.consultation_id}`);
            }
            console.log('Medical report added successfully');

            const responseUpdate = await fetch(`http://localhost:8001/consultations/consultation/report/${appointment.consultation_id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-access-token': token
                },
                body: JSON.stringify({
                    hasreport: true
                })
            });

            if (!responseUpdate.ok) {
                throw new Error(`Failed to update appointment with ID: ${appointment.consultation_id}`);
            }
            console.log('Appointment updated successfully');
            window.location.reload();

        } 
        catch (error) {
            console.error('Error adding medical report:', error);
        }

    }

    useEffect(() => {
        const fetchPastReports = async () => {
            try {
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
                const response = await fetch(`http://localhost:8001/records/record/vet/${vetId}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const records = await response.json();
                const recordsWithPet = await Promise.all(records.map(async (record) => {
                    const petResponse = await fetch(`http://localhost:8001/pets/pet/pet/${record.pet_id}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    const pet = await petResponse.json();
                    return { ...record, pet_id: pet.name };
                }));
                const recordsWithPetAndService = await Promise.all(recordsWithPet.map(async (record) => {
                    const consultationResponse = await fetch(`http://localhost:8001/consultations/consultation/consultation/${record.consultation_id}`, {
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
                    return { ...record, service_id: service.servicename };
                }
                ));
                setPastReports(recordsWithPetAndService);
            }
            catch (error) {
                console.error('Error fetching past reports:', error);
            }
        }
        fetchPastReports();
    }
    , []);


    return (
        <div className="vet-medical-reports-container">
            <div className='vetmenu'>
                <VetMenu />
            </div>
            <div className="vet-medical-reports-card">
                <button className="vet-medical-switch-btn" onClick={handleButtonClick}>
                    {showPastReports ? 'Hide Past Appointments Reports' : 'Show Past Appointments Reports'}
                </button>
                {showPastReports ? (
                    pastreports.length > 0 ? (
                        pastreports.map((report, index) => (
                            <div key={index} className="vet-medical-reports-report">
                                <h3>Report for consultation: {report.service_id} with {report.pet_id}</h3>
                                <p>Report: {report.report}</p>
                            </div>
                        ))
                    ) : (
                        <p>No reports yet</p>
                    )
                ) : (
                    pastappointments.length > 0 ? (
                        pastappointments.map((appointment, index) => (
                            <div key={index} className="vet-medical-reports-appointment">
                                <div className="appointment-info">
                                    <h3>Appointment date: {appointment.date}</h3>
                                    <h4>Hour: {appointment.hour}</h4>
                                    <p>Service: {appointment.service_id}</p>
                                    <p>Pet name: {appointment.pet_name}</p>
                                </div>
                                <div className="report-section">
                                    <textarea
                                        className="vet-medical-reports-textarea"
                                        value={reports[appointment.consultation_id] || ''}
                                        onChange={(e) => handleReportChange(e, appointment.consultation_id)}
                                        placeholder="Enter your report here"
                                        wrap="soft"
                                    />
                                    <button
                                        className="vet-medical-reports-btn"
                                        onClick={() => handleReportSubmit(appointment)}
                                    >
                                        Send Medical Report
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p>No consultations needing a report</p>
                    )
                )}
            </div>
        </div>
    );
}

export default VetMedicalReports;

import React, {useState, useEffect} from "react";
import "../componentsStyle/MedicalRecordsPet.css";
import { useNavigate } from "react-router-dom";

function MedicalRecordsPet() {
    const pet = JSON.parse(localStorage.getItem("pet"));
    const [medicalRecords, setMedicalRecords] = useState([]);
    const token = localStorage.getItem("token");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMedicalRecords = async () => {
            try {
                const response = await fetch(`http://localhost:8001/records/record/pet/${pet.pet_id}`, {
                    headers: {
                        "Content-Type": "application/json",
                        "x-access-token": token,
                    },
                });
    
                if (!response.ok) {
                    throw new Error(`Server responded with status ${response.status}`);
                }
    
                const data = await response.json();
    
                // Await the result of Promise.all
                const recordsWithService = await Promise.all(data.map(async (record) => {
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
                    return { ...record, service_id: service.servicename, date: consultation.date };
                }));
    
                const recordsWithServiceAndVetDetails = await Promise.all(recordsWithService.map(async (record) => {
                    const vetResponse = await fetch(`http://localhost:8001/vets/vet/${record.vet_id}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    const vet = await vetResponse.json();
    
                    const vetDetails = await fetch(`http://localhost:8001/users/user/${vet.user_id}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    const vetUser = await vetDetails.json();
                    return { ...record, vet_id: vetUser.name };
                }));
    
                setMedicalRecords(recordsWithServiceAndVetDetails);
            } catch (error) {
                console.error("Error fetching medical records:", error);
            }
        };
        fetchMedicalRecords();
    }, [pet.pet_id, token]);
    
    const handleBack = () => {
        navigate("/petprofiles");
    };

    return (
        <div className="medical-records-container">
            <div className="medical-records-header">
                <h2>Medical Records for: {pet.name}</h2>
                <button className="btn-back" onClick={handleBack}>Back</button>
            </div>
            <div className="medical-records">
                {medicalRecords.length > 0 ? (
                    medicalRecords.map((record) => (
                        <div className="record" key={record.report_id}>
                            <h3>{record.date}</h3>
                            <p>{record.description}</p>
                            <p>Vet Name: {record.vet_id}</p>
                            <p>Consultation for: {record.service_id}</p>
                            <p>Report: {record.report}</p>
                        </div>
                    ))
                ) : (
                    <p>No records yet</p>
                )}
            </div>
        </div>
    );
}

export default MedicalRecordsPet;
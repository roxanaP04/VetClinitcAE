import React, { useState, useEffect } from "react";
import "../componentsStyle/MainPage.css";
import "../componentsStyle/VetMainPage.css";
import VetSeeDetails from "../components/VetSeeDetails"; 
import Menu from "../components/Menu.js";
import VetMenu from "../components/VetMenu.js";
import { useNavigate } from 'react-router-dom';

function MainPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const token = localStorage.getItem("token");

  const isVet = user && user.isvet;

  //vet interface
  const handleConfirmation = async (appointment) => { 
    try {
      const response = await fetch(`http://localhost:8001/consultations/consultation/confirm/${appointment.consultation_id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-access-token': token
        },
        body: JSON.stringify({
          confirmed: true
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const updatedAppointment = await response.json();
      console.log('Appointment confirmed:', updatedAppointment);

      const updatedAppointments = appointments.map(app => 
        app.consultation_id === appointment.consultation_id 
          ? { ...app, isconfirmed: true, confirmationMessage: 'Confirmation sent!' } 
          : app
      );
      setAppointments(updatedAppointments);
      
    } catch (error) {
      console.error('Failed to confirm appointment:', error);
    }
  };

  useEffect(() => {
    if (!isVet) {
      return;
    }
    const fetchAppointments = async () => {
      let vetId;
      try {
        const response = await fetch(`http://localhost:8001/vets/vet/user/${user.user_id}`, {
          headers: {
            'x-access-token': token
          }
        });
        const vetData = await response.json();
        console.log("vetData", vetData);
        vetId = vetData.vet_id;
      } catch (error) {
        console.error('Failed to fetch vet:', error);
        return;
      }

      try {
        const response = await fetch(`http://localhost:8001/consultations/consultation/vet/${vetId}`, {
          headers: {
            'x-access-token': token
          }
        });
        const appointmentsData = await response.json();

        const today = new Date();
        const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

        const appointmentsForToday = appointmentsData.filter(appointment => appointment.date === todayString);

        const appointmentsWithDetails = await Promise.all(appointmentsForToday.map(async (appointment) => {
          const [petResponse, serviceResponse] = await Promise.all([
            fetch(`http://localhost:8001/pets/pet/pet/${appointment.pet_id}`, {
              headers: {
                'x-access-token': token
              }
            }),
            fetch(`http://localhost:8001/services/service/${appointment.service_id}`, {
              headers: {
                'x-access-token': token
              }
            })
          ]);

          const pet = await petResponse.json();
          const service = await serviceResponse.json();
          console.log("pet", pet);
          console.log("service", service);

          return {
            ...appointment,
            petName: pet.name, 
            serviceName: service.servicename,
            confirmationMessage: appointment.isconfirmed ? 'Confirmation sent!' : ''
          };
        }));
        console.log("appointmentsWithDetails", appointmentsWithDetails);
        setAppointments(appointmentsWithDetails);
      } catch (error) {
        console.error('Failed to fetch appointments:', error);
      }
    };

    fetchAppointments();
  }, [user.user_id, isVet]);

  //client interface
  const handleRegisterPet = () => {
    navigate("/addpet");
  };

  //client interface
  const handleBookAppointment = () => {
    navigate("/makeappointment");
  };

  //vet interface
  const handleSeeDetails = (appointment) => {
    setSelectedAppointment(appointment);
  };

  //vet interface
  const handleCloseDetails = () => {
    setSelectedAppointment(null);
  };


  if (!isVet) {
    return (
      <div className="mainpage-container">
        <div className="menu">
          <Menu />
        </div>
        <div className="content-container">
          <div className="picture-content">
            <h1>Passionate about your pets...</h1>
            <button className="content-btn" onClick={handleRegisterPet}>Register your pet</button>
          </div>
          <div className="content">
            <div className="content-text">
              <h2>About us...</h2>
              <p>Our team of professionals are here to provide you with the best care for your pets. We offer a wide range of services to keep your pets healthy and happy.</p>
            </div>
            <div className="appointment-content">
              <h2>Need to book an appointment for your pet?</h2>
              <button className="appointment-btn" onClick={handleBookAppointment}>Book an appointment</button>
            </div>
          </div>
        </div>
      </div>
    );
  }else{
    return (
        <div className="vetMainPage-container">
          <div className="vetMenu">
            <VetMenu />
          </div>
          <div className="vetContent-content">
            <div className="vetContent-text">
              <h2>Welcome, {user.name}!</h2>
              <p>Appointments for today:</p>
            </div>
            <div className="vetContent-appointments">
              <div className="appointments-list">
                {appointments.length > 0 ? (
                  appointments.map((appointment, index) => (
                    <div className="appointment-component" key={index}>
                      <div className="appointment-info" >
                        <p>Appointment with: {appointment.petName}</p>
                        <p>Time: {appointment.hour}</p>
                        <p>Service: {appointment.serviceName}</p>
                      </div>
                      <div className="appointment-actions-vet">
                        <button className="appointment-btn-vet" onClick={() => handleSeeDetails(appointment)}>See details</button>
                        <button className="appointment-btn-vet" onClick={() => handleConfirmation(appointment)}>Confirm</button>
                        {appointment.confirmationMessage && <p>{appointment.confirmationMessage}</p>}
                      </div>
                    </div>
                  ))
                ) : (
                  <p>No appointments for today.</p>
                )}
              </div>
            </div>
          </div>
          {selectedAppointment && (
            <>
              <div className="vet-see-details-backdrop" onClick={handleCloseDetails}></div>
                <VetSeeDetails
                    appointment={selectedAppointment}
                    onClose={handleCloseDetails}
                />
            </>
          )}
        </div>
      );
  }

}

export default MainPage;

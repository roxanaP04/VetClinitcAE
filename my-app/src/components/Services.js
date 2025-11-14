import React, { useState, useEffect } from "react";
import "../componentsStyle/Services.css";
import Menu from "../components/Menu.js";

function Services() {
    const [openDropdown, setOpenDropdown] = useState(null);
    const [services, setServices] = useState([]);
    const token = localStorage.getItem("token");

    const toggleDropdown = (index) => setOpenDropdown(openDropdown === index ? null : index);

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
        fetchServices();
    }, []);

    return (
        <div className="services-container">
            <div className="menu">
                <Menu />
            </div>
            <div className="services-content">
                <div className="services-description">
                    <h1>Our services</h1>
                    <p>With a team of prompt and efficient professionals, the Paws and Claws veterinary clinic offers a wide range of quality services at unbeatable prices:</p>
                </div>
                <div className="services-list">
                    {services.map((service, index) => (
                        <div key={index} className="dropdown-container">
                            <button className="dropdown-btn" onClick={() => toggleDropdown(index)}>
                                {service.servicename}
                            </button>
                            {openDropdown === index && (
                                <div className="dropdown-content">
                                    <h2>{service.servicetitledesc}</h2>
                                    <p>{service.servicedesc}</p>
                                    <button className="dropdown-close-btn" onClick={() => toggleDropdown(index)}>✕</button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Services;

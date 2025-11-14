import React, { useState, useEffect } from "react";
import "../componentsStyle/PetProfiles.css";
import Menu from "../components/Menu.js";
import backgroundImage from "../images/petProfBack.png";
import { useNavigate } from "react-router-dom";
import axios from "axios";


function PetProfiles() {
    const navigate = useNavigate();
    const [pets, setPets] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");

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
    
    async function fetchPets() {
        if (!user || !user.user_id || isNaN(parseInt(user.user_id, 10))) {
            console.error("Invalid user data");
            setLoading(false);
            return;
        }
    
        let clientId;
        try {
            const response = await axios.get(`http://localhost:8001/clients/client/user/${user.user_id}`, {
                headers: {
                    "x-access-token": token,
                },
            });
            if (response.data.auth === false) {
                console.error("Authentication failed:", response.data.message);
                setLoading(false);
                return;
            }
            clientId = response.data.client_id;
        } catch (error) {
            console.error("Error fetching client data:", error);
            setLoading(false);
            return;
        }
    
        try {
            const response = await axios.get(`http://localhost:8001/pets/pet/${clientId}`, {
                headers: {
                    "x-access-token": token,
                },
            });
            const data = response.data;
    
            if (data.auth === false) {
                console.error("Authentication failed:", data.message);
                setLoading(false);
                return;
            }
    
            const petsWithPhotos = await Promise.all(data.map(async (pet) => {
                const blob = await fetchPhoto(pet.pet_id);
                if (blob) {
                    const url = URL.createObjectURL(blob);
                    console.log("Photo URL:", typeof url);
                    return { ...pet, photoUrl: url };
                } else {
                    return { ...pet, photoUrl: null };
                }
            }));
    
            setPets(petsWithPhotos);
            console.log("Pets with photos: ", petsWithPhotos);
            setLoading(false);
            localStorage.setItem("pets", JSON.stringify(petsWithPhotos));
        } catch (error) {
            console.error("Error fetching pets:", error);
            setLoading(false);
        }
    }
    
    useEffect(() => {
        fetchPets();
    }, []);


    const handleDelete = async (petId) => {
        try {
            const response = await fetch(`http://localhost:8001/pets/pet/delete/${petId}`, {
                headers: {
                    "Content-Type": "application/json",
                    "x-access-token": token,
                },
                method: "DELETE",
            });
            if (!response.ok) throw new Error(`Failed to delete pet with ID: ${petId}`);
            setPets((prevPets) => prevPets.filter((p) => p.pet_id !== petId));
        } catch (error) {
            console.error("Error deleting pet:", error);
        }
    };

    const handleEdit = (pet) => {
        localStorage.setItem("pet", JSON.stringify(pet));
        navigate("/editpet");
    };

    const handleMedicalRecords = (pet) => {
        localStorage.setItem("pet", JSON.stringify(pet));
        navigate("/medicalrecordspet");
    };

    return (
        <div className="pet-container" style={{backgroundImage: `url(${backgroundImage})`,backgroundSize: "cover",backgroundPosition: "center",height: "100vh",}}>
            <div className="menu">
                <Menu />
            </div>
           {loading ? <div className="loading-pet">Loading...</div> : (
                <div className="pet-content">
                {pets.length > 0 ? (
                    pets.map((pet, index) => (
                        <div key={index} className="pet-card">
                            <div className="pet-image">
                                {pet.photoUrl ? (
                                   <img src={pet.photoUrl} style={{height: '200px', width: '300px'}}/>
                                ) : (
                                    <div>No Image Available</div>
                                )}
                            </div>
                            <div className="pet-info">
                                <p>Name: {pet.name}</p>
                                <p>Age: {pet.age}</p>
                                <p>Species: {pet.species}</p>
                                <p>Breed: {pet.breed}</p>
                                <p>Gender: {pet.sex}</p>
                            </div>
                            <div className="pet-actions">
                                <button className="btn" onClick={() => handleEdit(pet)}><small>Edit</small></button>
                                <button className="btn" onClick={() => handleMedicalRecords(pet)}><small>Medical records</small></button>
                                <button className="btn" onClick={() => handleDelete(pet.pet_id)}><small>Delete</small></button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div>No Pets Available</div>
                )}
            </div>
           )}
        </div>
    );
}

export default PetProfiles;

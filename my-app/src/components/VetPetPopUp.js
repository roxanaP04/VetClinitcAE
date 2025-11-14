import React, {useState, useEffect} from "react";
import "../componentsStyle/PetProfiles.css";
import axios from "axios";


function VetPetPopUp({ owner, onClose }) {
    const [pets, setPet] = useState([]);
    const [loading, setLoading] = useState(true);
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

    useEffect(() => {
        async function fetchPetPerClient(){
            let clientId;

            try {
                const response = await axios.get(`http://localhost:8001/clients/client/user/${owner.user_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                clientId = response.data.client_id;
            } catch (error) {
                console.error('Error fetching client data:', error);
                return;
            }

            try {
                const response = await fetch(`http://localhost:8001/pets/pet/${clientId}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                const data = await response.json();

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

                setPet(petsWithPhotos);
                console.log(petsWithPhotos);
                setLoading(false);
                localStorage.setItem("pets", JSON.stringify(data));
            } catch (error) {
                console.error('Error fetching pet:', error);
                setLoading(false);
            }
        };

        if(owner.user_id) {
            fetchPetPerClient();
        }

    }, [owner.user_id]);

    return (
        <div className="modal-backdrop">
            <div className="modal-content">
                <button onClick={onClose} className="modal-close-btn">X Close</button>
                <h2>{owner.name}'s Pets</h2>
                <div className="scrollable-pet-profiles">
                    {loading ? (
                        <p>Loading...</p>
                    ) : pets.length > 0 ? (
                        pets.map((pet, index) => (
                            <div key={index} className="pet-card">
                                <div className="pet-image">
                                    {pet.photoUrl ? (
                                    <img src={pet.photoUrl} style={{height: '200px', width: '250px'}}/>
                                    ) : (
                                        <div>No Image Available</div>
                                    )}
                                </div>
                                <p>Name: {pet.name}</p>
                                <p>Age: {pet.age}</p>
                                <p>Species: {pet.species}</p>
                                <p>Breed: {pet.breed}</p>
                                <p>Gender: {pet.sex}</p>
                            </div>
                        ))
                    ) : (
                        <p>No pets found for {owner.name}.</p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default VetPetPopUp;

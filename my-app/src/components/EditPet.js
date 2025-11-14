import React, {useState} from "react";
import '../componentsStyle/EditPet.css';
import { useNavigate } from 'react-router-dom';

function EditPet() {

    const pet = JSON.parse(localStorage.getItem("pet"));

    const [name, setName] = useState(pet ? pet.name : "");
    const [age, setAge] = useState(pet ? pet.age : "");
    const [species, setSpecies] = useState(pet ? pet.species : "");
    const [breed, setBreed] = useState(pet ? pet.breed : "");
    const [gender, setGender] = useState(pet ? pet.sex : "");

    const token = localStorage.getItem("token");

    const navigate = useNavigate();
    
    const handleSave = async () => {
        try {
            const response = await fetch(`http://localhost:8001/pets/pet/edit/${pet ? pet.pet_id : ''}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-access-token': token
                },
                body: JSON.stringify({
                    name: name,
                    age: age,
                    species: species,
                    breed: breed,
                    sex: gender
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log(data);

            navigate("/petprofiles");
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleCancel = () => {
        navigate("/petprofiles");
    }

    return(
        <div className="edit-pet-container">
            <div className="edit-card">
                <div className="edit-pet-header">
                    <h1>Edit Pet</h1>
                </div>
                <label htmlFor="name">Name:</label>
                <input type="text"
                     id="name" 
                     name="name" 
                     value={name} 
                     onChange={e => setName(e.target.value)} />
                <label htmlFor="age">Age:</label>
                <input type="text" 
                    id="age" 
                    name="age" 
                    value={age} 
                    onChange={e => setAge(e.target.value)} />
                <label htmlFor="species">Species:</label>
                <input type="text" 
                    id="species" 
                    name="species" 
                    value={species} 
                    onChange={e => setSpecies(e.target.value)} />
                <label htmlFor="breed">Breed:</label>
                <input type="text" 
                    id="breed" 
                    name="breed" 
                    value={breed} 
                    onChange={e => setBreed(e.target.value)} />
                <label htmlFor='gender'>Gender</label>
                <input type="text" 
                    id="gender" 
                    name="gender" 
                    value={gender} 
                    onChange={e => setGender(e.target.value)} />
                <div className="edit-buttons">
                    <button className="btn save-pet-btn" onClick={handleSave}>Save</button>
                    <button className="btn cancel-pet-btn" onClick={handleCancel}>Cancel</button>
                </div>
            </div>
            
        </div>
    );
}

export default EditPet;
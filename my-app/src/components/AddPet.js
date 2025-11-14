import React, { useState } from "react";
import "../componentsStyle/AddPet.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function AddPet() {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [age, setAge] = useState('');
    const [species, setSpecies] = useState('');
    const [breed, setBreed] = useState('');
    const [gender, setGender] = useState('');
    const [photo, setPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [error, setError] = useState('');

    const token = localStorage.getItem("token");


    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result);
            };
            reader.readAsDataURL(file);
            setPhoto(file);
        }
    };

    const uploadPhoto = async (petId) => {
        const formData = new FormData();
        const extension = photo.name.split('.').pop();
        formData.append('file', photo, `${petId}-petPhoto.${extension}`);

        try {
            await axios.post(`http://localhost:8001/photos/upload/${petId}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'x-access-token': token
                }
            });
            console.log(formData.get('file'));
            console.log('Photo uploaded successfully.');
        } catch (error) {
            console.error('Failed to upload photo:', error);
            setError('Failed to upload photo.');
        }
    };

    const handleAddPet = async () => {
        const user = JSON.parse(localStorage.getItem("user"));
        if(user.isvet) return;
    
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
            setError('Error fetching client data.');
            return;
        }
    
        try {
            const response = await axios.post('http://localhost:8001/pets/pet/add', {
                name: name,
                age: age,
                species: species,
                breed: breed,
                sex: gender, // Ensure your backend accepts 'sex' or 'gender' correctly
                gender: gender,
                client_id: clientId
            }, {
                headers: {
                    'x-access-token': token
                }
            });
    
            console.log('Pet added successfully:', response.data);
            const petId = response.data.pet_id;
    
            if (photo) {
                await uploadPhoto(petId);
            }
    
            navigate('/petprofiles');
        } catch (error) {
            console.error('Error adding pet:', error);
            setError('Failed to add pet.');
        }
    };
    

    const handleCancel = () => {
        navigate("/mainpage");
    };

    return (
        <div className="addPet-container">
            <div className="addPet-header">
                <h1>Add your pet</h1>
                <i className="fa fa-paw" aria-hidden="true"></i>
            </div>
            <div className="addPet-form">
                <div className="addPet-image">
                    <label htmlFor="petPhoto">Pet Photo:</label>
                    <input type="file" id="petPhoto" name="petPhoto" accept="image/*" onChange={handleFileChange}></input>
                    {photoPreview && (
                        <img src={photoPreview} alt="Pet preview" style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '10px' }} />
                    )}
                </div>
                <div className="addPet-info">
                    <label>Pet Name:</label>
                    <input type="text" name="petName" value={name} onChange={e => setName(e.target.value)} required />
                    <label>Pet Age:</label>
                    <input type="number" name="petAge" value={age} onChange={e => setAge(e.target.value)} required />
                    <label>Species:</label>
                    <select value={species} onChange={e => setSpecies(e.target.value)} required>
                        <option value=""></option>
                        <option value="Bird">Bird</option>
                        <option value="Cat">Cat</option>
                        <option value="Dog">Dog</option>
                        <option value="Reptile">Reptile</option>
                        <option value="Rodents">Rodents</option>
                        <option value="Turtle">Turtle</option>
                    </select>
                    <label>Breed:</label>
                    <input type="text" name="breed" value={breed} onChange={e => setBreed(e.target.value)} required />
                    <label>Gender:</label>
                    <select value={gender} onChange={e => setGender(e.target.value)}>
                        <option value=""></option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                    </select>
                </div>
            </div>
            <div className="addPet-buttons">
                <button type="reset" className="cancel-btn" onClick={handleCancel}>Home</button>
                <button type="submit" className="submit-btn" onClick={handleAddPet}>Add</button>
                {error && <p className="error-message">{error}</p>}
            </div>
        </div>
    );
}

export default AddPet;
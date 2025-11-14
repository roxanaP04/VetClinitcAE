import React, {useState} from "react";
import "../componentsStyle/SignUp.css";
import backgroundImage from "../images/signupImg.jpg"
import { useNavigate } from 'react-router-dom';
import axios from "axios";

function SignUp() {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isvet, setIsVet] = useState(false); 
    const isadmin = false;
    const hasaccess = false;
    const [error, setError] = useState('');

    const navigate = useNavigate();

    const handlePasswordMatch = async (e) => {
        e.preventDefault(); 
        if (password !== confirmPassword) {
            setError('Passwords do not match. Please check and try again.');
            return;
        }

        if(name === '' || phone === '' || address === '' || email === '' || username === '' || password === '') {
            setError('Please fill out all fields.');
            return;
        }

        const user = {
            name,
            phone,
            address,
            email,
            username,
            password,
            isvet,
            isadmin,
            hasaccess
        };
        console.log("User data:", user);
        

        try {
            const response = await axios.post('http://localhost:8001/users/user/signup', user);
            console.log("User created successfully:", response.data);
            navigate('/');
        } catch (error) {
            console.error("Error creating user:", error);
            setError('Failed to create user. Please try again later.');
        }
    };
    
    const handleCancelButton = () => {
        navigate('/');
    }

    return (
        <div className="signup-container" style={{ backgroundImage: `url(${backgroundImage})`, backgroundSize: 'cover', backgroundPosition: 'center', height: '100vh' }}> 
            <div className="pageTitle">
                <h1>SignUp form</h1>
            </div>
            <form className="signup-form">
                <input 
                    type="text" 
                    placeholder="Name" 
                    className="signup-input"
                    value={name}
                    onChange={(e) => {
                        setName(e.target.value);
                        setError('');
                    }}      
                /> 
                <input 
                    type="text" 
                    placeholder="Phone" 
                    className="signup-input" 
                    value={phone}
                    onChange={(e) => {setPhone(e.target.value); setError('')}}
                />
                <input 
                    type="text" 
                    placeholder="Address" 
                    className="signup-input" 
                    value={address}
                    onChange={(e) => {setAddress(e.target.value); setError('');}}
                />
                <input 
                    type="email" 
                    placeholder="Email" 
                    className="signup-input"
                    value={email}
                    onChange={(e) => {setEmail(e.target.value); setError('');}}
                 />
                <input 
                    type="text" 
                    placeholder="Username" 
                    className="signup-input" 
                    value={username}
                    onChange={(e) => {setUsername(e.target.value); setError('')}}
                />
                <input 
                    type="password" 
                    placeholder="Password" 
                    className="signup-input"
                    value={password}
                    onChange={(e) => {setPassword(e.target.value); setError('');}}
                />
                <input 
                    type="password" 
                    placeholder="Confirm Password" 
                    className="signup-input"
                    value={confirmPassword}
                    onChange={(e) => {setConfirmPassword(e.target.value); setError('');}}    
                />
                <div className="vet-checkbox">
                    <label>Are you a Vet?</label>
                    <input 
                        type="checkbox" 
                        value={isvet}
                        onChange={(e) => {setIsVet(e.target.checked)}}
                    />
                </div>
                <div className="signup-text">
                    <button type="submit" className="signup-btn" onClick={handlePasswordMatch}>Sign Up</button>
                    {error && <p className="error-message">{error}</p>}
                    <button type="button" className="cancel-btn-signup" onClick={handleCancelButton}>Cancel</button> 
                </div>
            </form>
        </div>

    );
}

export default SignUp;
import React, { useState } from 'react';
import axios from 'axios';
import '../componentsStyle/LogIn.css';
import vetPic from '../images/vetpic.png';
import { useNavigate } from 'react-router-dom';

function LogIn({setTokenExists}) {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');


    const handleLoginSuccess = (userData) => {
        console.log('User logged in:', userData);
        console.log('Access:', userData.user.hasaccess);
        console.log('Is Admin:', userData.user.isadmin);
        console.log('Is Vet:', userData.user.isvet);
    
        if(userData.user.hasaccess === false) {
            alert('Access denied. Please contact the administrator.');
            return;
        }
    
        if(userData.user.isadmin === true && userData.user.isvet === false) {
            console.log("Redirecting to admin main page.");
            localStorage.setItem('user', JSON.stringify(userData.user));
            localStorage.setItem('token', userData.token);
            setTokenExists(true);
            navigate('/adminmainpage');
            return;
        }
    
        console.log("Redirecting to main user page.");
        localStorage.setItem('user', JSON.stringify(userData.user));
        localStorage.setItem('token', userData.token);
        setTokenExists(true);
        navigate('/mainpage');
        addClientOrVet(userData);
    };
    
    
    const addClientOrVet = async (userData) => {
        console.log("Attempting to add user:", userData.user);
    
        if (userData.user.isadmin === true) {
            console.log("User is admin. Skipping add.");
            return;
        }
    
        try {
            const clientResponse = await axios.get(`http://localhost:8001/clients/client/user/${userData.user.user_id}`, {
                headers: { 'x-access-token': userData.token }
            });
            if (clientResponse.data) {
                console.log('Client found:', clientResponse.data);
                return; 
            }
        } catch (error) {
            if (error.response && error.response.status === 404) {
                console.log("No client found for user ID:", userData.user.user_id);
            } else {
                console.error("Error checking client:", error);
                return; 
            }
        }
    
        try {
            const vetResponse = await axios.get(`http://localhost:8001/vets/vet/user/${userData.user.user_id}`, {
                headers: { 'x-access-token': userData.token }
            });
            if (vetResponse.data) {
                console.log('Vet found:', vetResponse.data);
                return; 
            }
        } catch (error) {
            if (error.response && error.response.status === 404) {
                console.log("No vet found for user ID:", userData.user.user_id);
            } else {
                console.error("Error checking vet:", error);
                return; 
            }
        }
    
        if (!userData.user.isvet) {
            console.log("Adding user to clients table...");
            try {
                const response = await axios.post('http://localhost:8001/clients/client/add', {
                    user_id: userData.user.user_id
                }, {
                    headers: { 'x-access-token': userData.token }
                });
                console.log('Client added:', response.data);
            }
            catch (error) {
                console.error('Error adding client:', error);
            }
        } else {
            console.log("Adding user to vets table...");
            try {
                const response = await axios.post('http://localhost:8001/vets/vet/add', {
                    user_id: userData.user.user_id
                }, {
                    headers: { 'x-access-token': userData.token }
                });
                console.log('Vet added:', response.data);
            }
            catch (error) {
                console.error('Error adding vet:', error);
            }
        }
    };
    

    const handleSubmit = (e) => {
        e.preventDefault();
        if (username === '' || password === '') {
            alert('Please fill out all fields.');
            return;
        }
        
        axios.post('http://localhost:8001/users/user/login', {
            username: username,
            password: password
        })
        .then((response) => {
            console.log('User logged in:', response.data);
            handleLoginSuccess(response.data);
        })
        .catch((error) => {
            console.error('Error logging in:', error);
            alert('Invalid username or password. Please try again.');
        });
    };

    const handleSignUp = () => {
        navigate('/signup');
    };

    return (
        <div className="login-container">
            <img src={vetPic} alt="vet" className="vet-pic"/>
            <form className="login-form" onSubmit={handleSubmit}>
                <h1 className="welcome-sign">Welcome to Paws & Claws!</h1>
                <h1 className="login-title">Log In</h1>
                <input 
                    type="username" 
                    placeholder="Username" 
                    className="login-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />
                <input 
                    type="password" 
                    placeholder="Password" 
                    className="login-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <button type="submit" className="login-btn">Log In</button>
                <div className="signup-text">
                    <p>Don't have an account?</p>
                    <button type="button" className="signup-btn" onClick={handleSignUp}>Sign up</button>
                </div>
            </form>
        </div>
    );
}

export default LogIn;

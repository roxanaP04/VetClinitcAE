import React, {useEffect, useState} from "react";
import "../componentsStyle/AdminMainPage.css";
import { useNavigate } from "react-router-dom";
import AdminDetailsPopUp from "./AdminDetailsPopUp";

function AdminMainPage() {
    const user = JSON.parse(localStorage.getItem("user"));
    const navigate = useNavigate();

    const token = localStorage.getItem("token");

    const [clients, setClients] = useState([]);
    const [vets, setVets] = useState([]);
    const [isPopUpOpen, setIsPopUpOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    useEffect(() => {
        const fetchUserClients = async () => {
            const response = await fetch("http://localhost:8001/users/user",{
                headers: {
                    'x-access-token': token
                }
            });
            const data = await response.json();
            const clientData = data.filter(client => client.isvet === false && client.isadmin === false && client.hasaccess === false);
            setClients(clientData);
            console.log(clientData);
        };
        fetchUserClients();
    }, []); 

    useEffect(() => {
        const fetchUserVets = async () => {
            const response = await fetch("http://localhost:8001/users/user",{
                headers: {
                    'x-access-token': token
                }
            });
            const data = await response.json();
            const vetData = data.filter(vet => vet.isvet === true && vet.hasaccess === false);
            setVets(vetData);
            //console.log(vetData);
        }
        fetchUserVets();
    }, []);


    const handleStatistics = () => {
        navigate("/statistics");
    };

    const handleClients = () =>{
        navigate("/adminclients");
    }

    const handleVets = () =>{
        navigate("/adminvets");
    }

    const handleLogOut = () => {
        localStorage.clear();
        navigate("/");
    }

    const handleOpenPopUp = (user) => {
        setSelectedUser(user);
        setIsPopUpOpen(true);
    }

    const handleClosePopUp = () => {
        setIsPopUpOpen(false);
    }


    return (
        <div className="adminMainPage-container">
            <h2>Hello: {user.name} </h2>
            <div className="adminMainPage-upper">
                <div className="adminMainPage-upper-right">
                    <h2>New clients: </h2>
                    <div className="adminMainPage-new-users">
                        {
                            clients.length > 0 ? 
                            clients.map((client, index) => (
                                <p key={index} onClick={()=>handleOpenPopUp(client)} style={{ cursor: 'pointer'}}>{client.name}</p>
                            )) : 
                            <p>No new clients</p>
                        }
                    </div>
                </div>
                <div className="adminMainPage-upper-left">
                    <h2>New vets: </h2>
                    <div className="adminMainPage-new-users">
                        {
                            vets.length > 0 ? 
                            vets.map((vet, index) => (
                                <p key={index} onClick={()=>handleOpenPopUp(vet)} style={{ cursor: 'pointer'}}>{vet.name}</p>
                            )) : 
                            <p>No new vets</p>
                        }
                    </div>
                </div>
            </div>
            <div className="adminMainPage-bottom">
                <button className="adminMainPage-button" onClick={handleClients}>View Clients</button>
                <button className="adminMainPage-button" onClick={handleVets}>View Vets</button>
                <button className="adminMainPage-button" onClick={handleStatistics}>Statistics</button>
                <button className="adminMainPage-logout" onClick={handleLogOut}>LogOut</button>
            </div>
            <AdminDetailsPopUp isOpen={isPopUpOpen} onClose={handleClosePopUp} user={selectedUser} />
        </div>
    );
}

export default AdminMainPage;
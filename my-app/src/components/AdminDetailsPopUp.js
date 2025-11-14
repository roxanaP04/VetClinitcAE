import React, {useEffect} from "react";

const AdminDetailsPopUp= ({isOpen, onClose, user}) => {
    const token = localStorage.getItem("token");
    if (!isOpen) return null;

    console.log(user);

    const handleGrantAccess = () => {
        try{
            fetch(`http://localhost:8001/users/user/access/${user.user_id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'x-access-token': token
                },
                body: JSON.stringify({
                    hasaccess: true
                })
            });
            onClose();
            window.location.reload();
        }
        catch (error) {
            console.error('Failed to grant access:', error);

        }
    }

    const handleDenyAccess = () => {
        try{
            fetch(`http://localhost:8001/users/user/delete/${user.user_id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'x-access-token': token
                }
            });
            onClose();
            window.location.reload();
        }
        catch (error) {
            console.error('Failed to deny access:', error);
        }
    }
    

    return (
        <div className="popup">
            <div className="popup-inner">
                <button className="modal-close-btn" onClick={onClose}>X Close</button>
                <h2>User request details</h2>
                <p>Name: {user.name}</p>
                <p>Email: {user.email}</p>
                <p>Phone Number: {user.phone}</p>
                <p>Address: {user.address}</p>
                <p>Request for the role: {user.isvet ? "Veterinarian" : "Client"}</p>
                <button className="access-btn" onClick={handleGrantAccess}>Grant Access</button>
                <button className="reject-btn" onClick={handleDenyAccess}>Deny Access</button>
            </div>
        </div>
    );
}

export default AdminDetailsPopUp;
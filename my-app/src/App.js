import React, {useState, useEffect} from 'react';
import { Navigate } from 'react-router-dom';
import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LogIn from './components/LogIn';
import SignUp from './components/SignUp';
import MainPage from './components/MainPage';
import Services from './components/Services';
import PetProfiles from './components/PetProfiles';
import Appointments from './components/Appointments';
import AddPet from './components/AddPet';
import MakeAppointment from './components/MakeAppointment';
import EditPet from './components/EditPet';
import EditAppointment from './components/EditAppointment';
import VetClients from './components/VetClients';
import VetSchedule from './components/VetSchedule';
import VetSeeDetails from './components/VetSeeDetails';
import Statistics from './components/Statistics';
import PastAppointments from './components/PastAppointments';
import AdminMainPage from './components/AdminMainPage';
import AdminClients from './components/AdminClients';
import AdminVets from './components/AdminVets';
import VetStatistics from './components/VetStatistics';
import AdminSeeSchedule from './components/AdminSeeSchedule';
import VetSchedulePopUp from './components/VetSchedulePopUp';
import VetMedicalReports from './components/VetMedicalReports';
import MedicalRecordsPet from './components/MedicalRecordsPet';
import AccessDenied from './components/AccessDenied';
import {jwtDecode} from 'jwt-decode';


function App() {
  const [tokenExists, setTokenExists] = useState(false);
  const [isCheckingToken, setIsCheckingToken] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setTokenExists(!!token);
    setIsCheckingToken(false);
  }, []);

  const isTokenExpired = (token) => {
    try {
      const decoded = jwtDecode(token);
      return decoded.exp < Date.now() / 1000;
    } catch (error) {
      return true; 
    }
  };

  const ProtectedRoute = ({ element }) => {
    const token = localStorage.getItem('token');
    if (!token || isTokenExpired(token)) {
      return <Navigate to="/accessdenied" />;
    }
    return element;
  };

  return (
    <div className="App">
      <Router>
        <Routes>
          <Route path="/" element={<LogIn setTokenExists={setTokenExists} />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/mainpage" element={<ProtectedRoute element={<MainPage />} />} />
          <Route path="/services" element={<ProtectedRoute element={<Services />} />} />
          <Route path="/petprofiles" element={<ProtectedRoute element={<PetProfiles />} />} />
          <Route path="/appointments" element={<ProtectedRoute element={<Appointments />} />} />
          <Route path="/pastappointments" element={<ProtectedRoute element={<PastAppointments />} />} />
          <Route path="/addpet" element={<ProtectedRoute element={<AddPet />} />} />
          <Route path="/makeappointment" element={<ProtectedRoute element={<MakeAppointment />} />} />
          <Route path="/editpet" element={<ProtectedRoute element={<EditPet />} />} />
          <Route path="/editappointment" element={<ProtectedRoute element={<EditAppointment />} />} />
          <Route path="/vetclients" element={<ProtectedRoute element={<VetClients />} />} />
          <Route path="/vetschedule" element={<ProtectedRoute element={<VetSchedule />} />} />
          <Route path="/vetseedetails" element={<ProtectedRoute element={<VetSeeDetails />} />} />
          <Route path="/statistics" element={<ProtectedRoute element={<Statistics />} />} />
          <Route path="/adminmainpage" element={<ProtectedRoute element={<AdminMainPage />} />} />
          <Route path='/adminclients' element={<ProtectedRoute element={<AdminClients />} />} />
          <Route path='/adminvets' element={<ProtectedRoute element={<AdminVets />} />} />
          <Route path='/vetstatistics' element={<ProtectedRoute element={<VetStatistics />} />} />
          <Route path='/adminseeschedule' element={<ProtectedRoute element={<AdminSeeSchedule />} />} />
          <Route path='/vetschedulepopup' element={<ProtectedRoute element={<VetSchedulePopUp />} />} />
          <Route path='/vetmedicalreports' element={<ProtectedRoute element={<VetMedicalReports />} />} />
          <Route path='/medicalrecordspet' element={<ProtectedRoute element={<MedicalRecordsPet />} />} />
          <Route path='/accessdenied' element={<AccessDenied />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;

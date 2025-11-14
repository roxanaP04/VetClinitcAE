import React, {useState, useEffect} from "react";
import "../componentsStyle/VetStatistics.css";
import VetMenu from "./VetMenu";
import { Bar, BarChart, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function VetStatistics() {
    const vet = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
    const [noOfClients, setNoOfClients] = useState(0);
    const [noOfAppointmentsWeek, setNoOfAppointmentsWeek] = useState(0);
    const [noOfAppointmentsMonth, setNoOfAppointmentsMonth] = useState(0);
    const [noOfAppointmentsLastMonth, setNoOfAppointmentsLastMonth] = useState(0);
    const [petTypes, setPetTypes] = useState([]);
    const [noOfAppointmentsByDay, setNoOfAppointmentsByDay] = useState(0);


    useEffect(() => {
        const fetchClientsPerVet = async () => {
            let vetId;
            try {
                const response = await fetch(`http://localhost:8001/vets/vet/user/${vet.user_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                const vetData = await response.json();
                vetId = vetData.vet_id;
            } catch (error) {
                console.error('Error fetching vet data:', error);
                return;
            }
            //console.log("Vet ID:", vetId);

            //get the consultations for the vet
            try{
                const response = await fetch(`http://localhost:8001/consultations/consultation/vet/${vetId}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const consultationsData = await response.json();
                //console.log("Consultations Data:", consultationsData);

                const petsArray = consultationsData
                    .map(consultation => consultation.pet_id)
                    .filter((pet_id, index, self) => self.indexOf(pet_id) === index);

                //console.log("Pets Array:", petsArray);

                let allPetData = [];

                for(let i = 0; i < petsArray.length; i++){
                    const response = await fetch(`http://localhost:8001/pets/pet/pet/${petsArray[i]}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    const petData = await response.json();
                    allPetData.push(petData);
                }
                //console.log("All Pet Data:", allPetData);

                const petCounts = allPetData.reduce((counts, pet) => {
                if (counts[pet.species]) {
                    counts[pet.species]++;
                } else {
                    counts[pet.species] = 1;
                }
                return counts;
                }, {});

                //console.log("Pet Counts:", petCounts);
                setPetTypes(petCounts);

                const clientsArray = allPetData.map(pet => pet.client_id).filter((client_id, index, self) => self.indexOf(client_id) === index);
                //console.log("Clients Array:", clientsArray);

                setNoOfClients(clientsArray.length);
            }
            catch (error) {
                console.error('Error fetching consultations data:', error);
                return;
            }

        };
        fetchClientsPerVet();

    }, []);

    useEffect(() => {
        const fetchScheduleVet = async () => {
            let vetId;
            try {
                const response = await fetch(`http://localhost:8001/vets/vet/user/${vet.user_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                const vetData = await response.json();
                vetId = vetData.vet_id;
            } catch (error) {
                console.error('Error fetching vet data:', error);
                return;
            }

            try{
                const response = await fetch(`http://localhost:8001/schedules/schedule/vet/${vetId}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const schedulesData = await response.json();
                console.log("Schedules Data:", schedulesData);

                const today = new Date();
                const todayYear = today.getFullYear();
                const todayMonth = today.getMonth();
                const todayDay = today.getDate();
                const todayDate = new Date(todayYear, todayMonth, todayDay);


                //this week
                const weekStart = new Date(todayDate);
                weekStart.setDate(todayDate.getDate() - todayDate.getDay());
                const weekEnd = new Date(todayDate);
                weekEnd.setDate(todayDate.getDate() - todayDate.getDay() + 7);

                const appointmentsWeek = schedulesData.filter(schedule => {
                    const scheduleDate = new Date(schedule.day);
                    return scheduleDate >= weekStart && scheduleDate <= weekEnd;
                }
                );
                console.log("Appointments Week:", appointmentsWeek);
                setNoOfAppointmentsWeek(appointmentsWeek.length);

                //count how many appointments are scheduled for each day of the week
                const appointmentsByDay = appointmentsWeek.reduce((counts, schedule) => {
                    const scheduleDate = new Date(schedule.day);
                    const day = scheduleDate.getDay();
                    if (counts[day]) {
                        counts[day]++;
                    } else {
                        counts[day] = 1;
                    }
                    return counts;
                }, {});

                console.log("Appointments by Day:", appointmentsByDay);
                setNoOfAppointmentsByDay(appointmentsByDay);

                //this month
                const monthStart = new Date(todayDate.getFullYear(), todayDate.getMonth(), 1);
                const monthEnd = new Date(todayDate.getFullYear(), todayDate.getMonth() + 1, 0);


                const appointmentsMonth = schedulesData.filter(schedule => {
                    const scheduleDate = new Date(schedule.day);
                    return scheduleDate >= monthStart && scheduleDate <= monthEnd;
                }
                );
                //console.log("Appointments this Month:", appointmentsMonth);
                setNoOfAppointmentsMonth(appointmentsMonth.length);

                //last month
                const lastMonthStart = new Date(todayDate.getFullYear(), todayDate.getMonth() - 1, 1);
                const lastMonthEnd = new Date(todayDate.getFullYear(), todayDate.getMonth(), 1);

                const appointmentsLastMonth = schedulesData.filter(schedule => {
                    const scheduleDate = new Date(schedule.day);
                    return scheduleDate >= lastMonthStart && scheduleDate <= lastMonthEnd;
                }
                );
                //console.log("Appointments Last Month:", appointmentsLastMonth);
                setNoOfAppointmentsLastMonth(appointmentsLastMonth.length);

            }catch (error) {
                console.error('Error fetching schedules data:', error);
                return;
            }

        }
        fetchScheduleVet();
    }, []);



    //bar chart comparing this month to the last
    const todayDate = new Date();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const thisMonth = monthNames[todayDate.getMonth()];
    const lastMonth = monthNames[todayDate.getMonth() - 1];
    const data = [
        { name: lastMonth, Appointments: noOfAppointmentsLastMonth },
        { name: thisMonth, Appointments: noOfAppointmentsMonth }
    ];
    
    const renderComparingThisMonthToTheLast = (
        <ResponsiveContainer width="70%" height={400}>
            <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Appointments" fill="#8884d8" />
            </BarChart>
        </ResponsiveContainer>
    );

    //line chart week program occupation by days
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dataByDay = days.map((day, index) => ({
        name: day,
        Appointments: noOfAppointmentsByDay[index] || 0
    }));

    const renderWeekProgramOccupation = (
        <ResponsiveContainer width="70%" height={400}>
            <LineChart data={dataByDay} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="Appointments" stroke="#8884d8" activeDot={{ r: 8 }} />
            </LineChart>
        </ResponsiveContainer>
    );
    

    //bar chart pet types
    const petChartData = Object.keys(petTypes).map(species => ({
        name: species,
        count: petTypes[species]
    }));

    const renderPetTypes = (
        <ResponsiveContainer width="70%" height={400}>
            <BarChart data={petChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" />
            </BarChart>
        </ResponsiveContainer>
    );


    return (
        <div className="vet-statistics-container">
            <div className="vet-menu">
                <VetMenu />
            </div>
            <div className="vet-statistics">
                <h2>My profile: </h2>
                <div className="vet-statistics-info-profile">
                    <p>Name: {vet.name}</p>
                    <p>Phone: {vet.phone}</p>
                    <p>Email: {vet.email}</p>
                    <p>Address: {vet.address}</p>
                </div>
                <div className="vet-statistics-info">
                    <h2>My statistic:</h2>
                    <p>Number of clients: {noOfClients}</p>
                    <p>Number of appointments this week: {noOfAppointmentsWeek}</p>
                    <p>Number of appointments this month:{noOfAppointmentsMonth}</p>
                    <h2>Pet types average: </h2>
                    {renderPetTypes}
                    <h2>Week program occupation by days: </h2>
                    {renderWeekProgramOccupation}
                    <h2>Comparation between this month and the last one activity: </h2>
                    {renderComparingThisMonthToTheLast}
                </div>
              
            </div>
        </div>
    );
}

export default VetStatistics;
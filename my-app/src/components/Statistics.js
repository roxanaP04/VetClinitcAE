import React, { useEffect, useState } from "react";
import '../componentsStyle/Statistics.css';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
        LineChart, Line, PieChart, Pie, Cell, LabelList} 
from 'recharts';
import { useNavigate } from "react-router-dom";

function Statistics() {
    const [currentView, setCurrentView] = useState('vet'); 
    const [workingHoursPerMonth, setWorkingHoursPerMonth] = useState([]);
    const [consultationsPerVet, setConsultationsPerVet] = useState([]); 
    const [clientsPerVet, setClientsPerVet] = useState([]);
    const [petTypes, setPetTypes] = useState([]);
    const [petCount, setPetCount] = useState(0);
    const [petsPerClient, setPetsPerClient] = useState([]);
    const [consultationsPetCount, setConsultationsPetCount] = useState([]);
    const [dailyConsultations, setdailyConsulations] = useState([]); 
    const [petGender, setPetGender] = useState('');

    const token = localStorage.getItem('token');

    const navigate= useNavigate();

    const todayDate = new Date();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const thisMonth = monthNames[todayDate.getMonth()];
      
  

    //vet statistics, display clients per vet
    useEffect(() => {
        const fetchClientsPerVet = async () => {
            const vetsResponse = await axios.get('http://localhost:8001/vets/vet', {
                headers: {
                    'x-access-token': token
                }
            });
            const vetWithDetails = await Promise.all(vetsResponse.data.map(async vet => {
                const userResponse = await axios.get(`http://localhost:8001/users/user/${vet.user_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                return { ...vet, ...userResponse.data};
            }));

            const petPerVet = await Promise.all(vetsResponse.data.map(async vet => {
                const consultationsResponse = await axios.get(`http://localhost:8001/consultations/consultation/vet/${vet.vet_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                const petIds = consultationsResponse.data.map(consultation => consultation.pet_id);
                const clientsPerVet = await Promise.all(petIds.map(async petId => {
                    const petResponse = await axios.get(`http://localhost:8001/pets/pet/pet/${petId}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    return petResponse.data.client_id;
                }));
                const uniqueClientIds = [...new Set(clientsPerVet)];

                const vetDetails = vetWithDetails.find(details => details.vet_id === vet.vet_id);

                return {
                    vet_name: vetDetails ? vetDetails.name : 'Unknown',
                    num_clients: uniqueClientIds.length
                };
            }));

            setClientsPerVet(petPerVet);
            //console.log(petPerVet);
        };
        fetchClientsPerVet();
    }, []);

    //vet statistics, display daily consultations
    useEffect(() => {
        const fetchDailyConsultations = async () => {
            const vetsResponse = await axios.get('http://localhost:8001/vets/vet', {
                headers: {
                    'x-access-token': token
                }
            });
            const vetDetails = await Promise.all(vetsResponse.data.map(async vet => {
                const userResponse = await axios.get(`http://localhost:8001/users/user/${vet.user_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                return { ...vet, ...userResponse.data };
            }));

            const currentDate = new Date();
            const consultationsToday = await Promise.all(vetDetails.map(async vet => {
                const consultationsResponse = await axios.get(`http://localhost:8001/consultations/consultation/vet/${vet.vet_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                const consultationsToday = consultationsResponse.data.filter(consultation => {
                    const consultationDate = new Date(consultation.date);
                    return consultationDate.getDate() === currentDate.getDate() &&
                        consultationDate.getMonth() === currentDate.getMonth() &&
                        consultationDate.getFullYear() === currentDate.getFullYear();
                });
                //console.log('Consultations today:', consultationsToday);
                const hours = consultationsToday.map(consultation => {
                    return consultation.hour;
                });
                //console.log('Hours:', hours);

                return {
                    vet_name: vet.name,
                    num_consultations: consultationsToday.length,
                    working_hours: hours
                };

            }));

            setdailyConsulations(consultationsToday);
            //console.log(consultationsToday);
           
        };
        fetchDailyConsultations();
    }, []);

    //vet statistics, how many consultations per vet per week
    useEffect(() => {
        const fetchConsultationsPerVet = async () => {
            const vetsResponse = await axios.get('http://localhost:8001/vets/vet', {
                headers: {
                    'x-access-token': token
                }
            });
            const vetDetails = await Promise.all(vetsResponse.data.map(async vet => {
                const userResponse = await axios.get(`http://localhost:8001/users/user/${vet.user_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                return { ...vet, ...userResponse.data };
            }));

            const weeksData = Array.from({ length: 4 }, (_, index) => {
                const weekObj = { week: `Week ${index + 1}` };
                vetDetails.forEach(vet => {
                    weekObj[vet.name] = 0; 
                });
                return weekObj;
            });

            await Promise.all(vetDetails.map(async vetDetail => {
                const consultationsResponse = await axios.get(`http://localhost:8001/consultations/consultation/vet/${vetDetail.vet_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                const currentDate = new Date();
                const consultationsThisMonth = consultationsResponse.data.filter(consultation => {
                    const consultationDate = new Date(consultation.date);
                    return consultationDate.getMonth() === currentDate.getMonth() &&
                        consultationDate.getFullYear() === currentDate.getFullYear();
                });
                // console.log('Consultations this month : ',consultationsThisMonth);

                consultationsThisMonth.forEach(consultation => {
                const consultationDate = new Date(consultation.date);
                const weekIndex = Math.min(Math.floor(consultationDate.getDate() / 7))-1;

                // Check if weeksData[weekIndex] is not undefined
                if (weeksData[weekIndex] === undefined) {
                    weeksData[weekIndex] = {};
                }

                // Check if weeksData[weekIndex][vetDetail.name] is not undefined
                if (weeksData[weekIndex][vetDetail.name] === undefined) {
                    weeksData[weekIndex][vetDetail.name] = 0;
                }

                weeksData[weekIndex][vetDetail.name] += 1;
                });
            }));

            setConsultationsPerVet(weeksData);
            console.log('week data',weeksData);
        };

        fetchConsultationsPerVet();
    }, []);
    
    //vet statistics, how many consultations and working hours per vet per month
    useEffect(() => {
        const fetchWorkingHoursPerMonth = async () => {
        try {
            const response = await axios.get('http://localhost:8001/consultations/statistics/consultations-per-vet-this-month', {
                headers: {
                    'x-access-token': token
                }
            });
            //console.log('Data fetched:', response.data);
            const vetIds = response.data.map(item => item.vet_id);
            //console.log('Vet IDs:', vetIds);
            const vets = await Promise.all(vetIds.map(async vetId => {
                const response = await axios.get(`http://localhost:8001/vets/vet/${vetId}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                return response.data;
            }));
            //console.log('Vets:', vets);

            const vetNames = await Promise.all(vets.map(async vet => {
                const response = await axios.get(`http://localhost:8001/users/user/${vet.user_id}`, {
                    headers: {
                        'x-access-token': token
                    }
                });
                return response.data.name;
            }));
            //console.log('Vet names:', vetNames);

            const modifiedData = response.data.map((item, index) => ({
                vet_name: vetNames[index],
                num_consultations: item.num_consultations,
                working_hours: (item.num_consultations * 40 / 60).toFixed(2) 
            }));
            setWorkingHoursPerMonth(modifiedData);
            //console.log(modifiedData);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
        };
        fetchWorkingHoursPerMonth();
    }, []);

    //vet statistics, how many pets of each type
    const allPetTypes= ['Bird', 'Cat', 'Dog', 'Reptile', 'Rodents', 'Turtle'];
    useEffect(() => {
        const fetchPetTypes = async () => {
            try {
                const petResponse = await axios.get('http://localhost:8001/pets/pet', {
                    headers: {
                        'x-access-token': token
                    }
                });
                const petTypes = petResponse.data.map(pet => pet.species);
                //console.log('Pet types:', petTypes);
                const petTypeCount = allPetTypes.map(type => ({
                    type: type,
                    count: petTypes.filter(petType => petType === type).length
                }));

                const totalPetCount = petTypes.length;
                setPetCount(totalPetCount);

                setPetTypes(petTypeCount);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        fetchPetTypes();
    }, []);

    //client statistics, how many pets per client
    useEffect(() => {
        const fetchPetsPerClient = async () => {
            try {
                const petResponse = await axios.get('http://localhost:8001/pets/pet', {
                    headers: {
                        'x-access-token': token
                    }
                });
                const petPerClient = petResponse.data.map(pet => pet.client_id);

                const clientResponse = await axios.get('http://localhost:8001/clients/client', {
                    headers: {
                        'x-access-token': token
                    }
                });
                const clientsWithDetails = await Promise.all(clientResponse.data.map(async client => {
                    const userResponse = await axios.get(`http://localhost:8001/users/user/${client.user_id}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    return { ...client, ...userResponse.data };
                }));

                const petCountPerClient = clientsWithDetails.map(client => ({
                    client_name: client.name,
                    num_pets: petPerClient.filter(pet => pet === client.client_id).length
                }));

                setPetsPerClient(petCountPerClient);
                //console.log(petCountPerClient);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        fetchPetsPerClient();
    }, []);

    //client statistics, how many consultations per pet AAAAAAAAAAAAAAAAAAAAAAAAA
    useEffect(() => {
        const fetchConsultationsPerPet = async () => {
            try {
                const petResponse = await axios.get('http://localhost:8001/pets/pet', {
                    headers: {
                        'x-access-token': token
                    }
                });
                const petIds = petResponse.data.map(pet => pet.pet_id);
                const petWithDetails = await Promise.all(petIds.map(async petId => {
                    const petResponse = await axios.get(`http://localhost:8001/pets/pet/pet/${petId}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    return petResponse.data;
                }));

                const clientResponse = await axios.get('http://localhost:8001/clients/client', {
                    headers: {
                        'x-access-token': token
                    }
                });
                const clientsWithDetails = await Promise.all(clientResponse.data.map(async client => {
                    const userResponse = await axios.get(`http://localhost:8001/users/user/${client.user_id}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    return { ...client, ...userResponse.data };
                }));

                const consultationsPerPet = await Promise.all(petWithDetails.map(async pet => {
                    const consultationsResponse = await axios.get(`http://localhost:8001/consultations/consultation/pet/${pet.pet_id}`, {
                        headers: {
                            'x-access-token': token
                        }
                    });
                    return {
                        client_name: clientsWithDetails.find(client => client.client_id === pet.client_id).name,
                        pet_name: pet.name,
                        pet_type: pet.species,
                        num_consultations: consultationsResponse.data.length
                    };
                }));

                setConsultationsPetCount(consultationsPerPet);
                console.log(consultationsPerPet);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        fetchConsultationsPerPet();
    }, []);

    //client statistics, pets gender
    useEffect(() => {
        const fetchPetGender = async () => {
            try {
                const petResponse = await axios.get('http://localhost:8001/pets/pet', {
                    headers: {
                        'x-access-token': token
                    }
                });
                const petGenderCount = petResponse.data.reduce((acc, pet) => {
                    const gender = pet.sex.toLowerCase(); 
                    acc[gender] = (acc[gender] || 0) + 1;
                    return acc;
                }, {});
                setPetGender(petGenderCount); 
                console.log(petGenderCount);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        fetchPetGender();
    }, []);
    

    //pie chart vet statistics
    const COLORS = ['#8884d8' ,'#82ca9d', '#FF8042', '#24CBE5', '#64E572', '#FF9655', '#FFF263', '#6AF9C4'];  
    const renderClientsPerVetPieChart = (
        <ResponsiveContainer width="95%" height={300}>
            <PieChart>
                <Pie
                    data={clientsPerVet}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="num_clients"
                    nameKey="vet_name" 
                >
                    {clientsPerVet.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip 
                    formatter={(value, name, props) => [value, props.payload.vet_name]} 
                />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    );

    //line chart vet statistics
    const hours= ["9:30", "10:10", "10:50", "11:30", "12:10", "12:50", "13:30", "14:10", "14:50", "15:30", "16:10", "16:50", "17:30", "18:10", "18:50", "19:30", "20:10", "20:50", "21:30"];
    const renderDailyConsultationsLineChart = (
        <ResponsiveContainer width="100%" height={180}>
          <LineChart
            data={hours.map(hour => {
              const hourObj = { hour: hour }; 
              dailyConsultations.forEach(consultation => {
                hourObj[consultation.vet_name] = consultation.working_hours.reduce(
                  (count, consultationHour) => {
                    if (consultationHour.startsWith(hour)) {
                      return count + 1;
                    }
                    return count;
                  }, 0);
              });
              return hourObj;
            })}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            {
              dailyConsultations.map((consultation, index) => (
                <Line 
                  key={consultation.vet_name}
                  type="monotone" 
                  dataKey={consultation.vet_name} 
                  stroke={["#8884d8", "#82ca9d", "#ffc658", "#ff8042"][index % 4]} 
                />
              ))
            }
          </LineChart>
        </ResponsiveContainer>
    );
      
    //line chart vet statistics
    const renderConsultationsPerVetLineChart = (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart
                data={consultationsPerVet}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                {
                    consultationsPerVet.length > 0 && 
                    Object.keys(consultationsPerVet[0]).filter(key => key !== 'week').map((vetName, index) => (
                        <Line
                            key={vetName}
                            type="monotone"
                            dataKey={vetName}
                            stroke={["#8884d8", "#82ca9d", "#ffc658", "#ff8042"][index % 4]}
                        />
                    ))
                }
            </LineChart>
        </ResponsiveContainer>
    );
    
    //bar chart vet statistics
    const renderHoursAndConsultationsBarChart =  (
        <ResponsiveContainer width="95%" height={400}>
            <BarChart data={workingHoursPerMonth} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="vet_name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="num_consultations" fill="#8884d8" name="Consultations" />
                <Bar dataKey="working_hours" fill="#82ca9d" name="Working hours" />
                </BarChart>
        </ResponsiveContainer>
    );


    //pie chart client statistics
    const renderPetsPerClientPieChart = (
        <ResponsiveContainer width="95%" height={300}>
            <PieChart>
                <Pie
                    data={petsPerClient}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="num_pets"
                    nameKey="client_name" 
                >
                    {petsPerClient.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip 
                    formatter={(value, name, props) => [value, props.payload.client_name]} 
                />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    );

    //bar chart client statistics
    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <div className="custom-tooltip">
                    <p className="intro">{`Owner name : ${payload[0].payload.client_name}`}</p>
                    <p className="desc">{`Pet name : ${payload[0].payload.pet_name}`}</p>
                    <p className="intro">{`Pet species : ${payload[0].payload.pet_type}`}</p>
                    <p className="desc">{`Consultations : ${payload[0].value}`}</p>
                </div>
            );
        }

        return null;
    };

    const renderConsultationsPerPetBarChart = (
        <ResponsiveContainer width="95%" height={400}>
            <BarChart data={consultationsPetCount} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="pet_name" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="num_consultations" fill="#8884d8" name="Consultations" />
            </BarChart>
        </ResponsiveContainer>
    );

    //pie chart client statistics
    const genderCOLORS = ['#FF69B4', '#1E90FF'];
    const renderPetGenderPieChart =  (
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie
              data={[
                { name: 'Female', value: petGender.female },
                { name: 'Male', value: petGender.male }
              ]}
              cx="50%"
              cy="50%"
              outerRadius={100}
              label
            >
              {
                Object.keys(petGender).map((gender, index) => (
                  <Cell key={`cell-${index}`} fill={genderCOLORS[index]} />
                ))
              }
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
    );

    //bar chart client statistics
    const renderPetTypesBarChart = (
        <ResponsiveContainer width="95%" height={400}>
            <BarChart data={petTypes} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" />
                <YAxis />
                <Tooltip />
                <Legend />
            <Bar dataKey="count" fill="#FF9655" name="Pet count" />
            </BarChart>
        </ResponsiveContainer>
    );

    const handleBack= ()=>{
        navigate("/adminmainpage");
    }

    return (
        <div className="statistics">
            <div className="statistics-header">
                <div className="staistics-choice-buttons">
                    <button className="statistics-btn" onClick={() => setCurrentView('vet')}>Vets statistics</button>
                    <button className="statistics-btn" onClick={() => setCurrentView('client')}>Clients statistics</button>
                </div>
                <button className="btn-back" onClick={handleBack}>Back</button>
            </div>
            <div className="statistics-content">
                {currentView === 'vet' ? (
                    <>
                        <h2>Clients per vet: </h2>
                        {renderClientsPerVetPieChart}
                        <h2>Today's working hours: </h2>
                        {renderDailyConsultationsLineChart}
                        <h2>Consultations per week in {thisMonth}:</h2>
                        {renderConsultationsPerVetLineChart}
                        <h2>Consultations and working hours in {thisMonth}:</h2>
                        {renderHoursAndConsultationsBarChart}
                    </>
                ) : (
                    <div className="statistics-client-details">
                        <h2>Pets per client: </h2>
                        {renderPetsPerClientPieChart}
                        <h2>Consultations for pets: </h2>
                        {renderConsultationsPerPetBarChart}
                        <h2>Gender average: </h2>
                        {renderPetGenderPieChart}
                        <h2>Pet type: <small>(there are {petCount} pets)</small></h2>
                        {renderPetTypesBarChart}
                    </div>
                )}
            </div>
        </div>
    );
    
}

export default Statistics;

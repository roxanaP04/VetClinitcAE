const express = require('express');
const cors = require('cors');
const { testDbConnection } = require('./dbConfig.js');
const userRouter = require('./routes/UserRouter.js');
const serviceRouter = require('./routes/ServicesRouter.js');
const petRouter = require('./routes/PetRouter.js');
const clientRouter = require('./routes/ClientRouter.js');
const vetRouter = require('./routes/VetRouter.js');
const consultationRouter = require('./routes/ConsultationRouter.js');
const scheduleRouter = require('./routes/ScheduleRouter.js');
const photoRouter = require('./routes/PhotoRouter.js');
const recordRouter = require('./routes/MedicalReportsRouter.js');

let app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({
    extended: true
}));

app.use('/users', userRouter);
app.use('/services', serviceRouter);
app.use('/pets', petRouter);
app.use('/clients', clientRouter);
app.use('/vets', vetRouter);
app.use('/consultations', consultationRouter);
app.use('/schedules', scheduleRouter);
app.use('/photos', photoRouter);
app.use('/records', recordRouter);

testDbConnection();

let port = process.env.PORT || 8001;
app.listen(port);
console.log('API is runnning at ' + port);
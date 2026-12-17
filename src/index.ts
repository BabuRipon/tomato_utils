import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import uploadRoute from './routes/cloudinary.js';
import paymentRoutes from './routes/payment.js';
import { connectToRabbitmq } from './config/rabbitmq.js';

const app = express();
connectToRabbitmq();

app.use(cors());
app.use(express.json({limit: '50mb'}));
// app.use(express.urlencoded({limit: '50mb', extended: true}))

app.use('/api/utils', uploadRoute);
app.use('/api/payment', paymentRoutes);

const port = process.env.PORT || 5002;
app.listen(port, async () => {
    console.log('Utils endpoint running on port: ',port);
})

// docker run -d --name rabbitmq_container --hostname rabbitmq_hostname -e RABBITMQ_DEFAULT_USER=admin -e RABBITMQ_DEFAULT_PASS=admin123 -p 15672:15672 -p 5672:5672 rabbitmq:3-management
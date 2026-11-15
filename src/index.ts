import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import uploadRoute from './routes/cloudinary.js';

const app = express();

app.use(cors());
app.use(express.json({limit: '50mb'}));
// app.use(express.urlencoded({limit: '50mb', extended: true}))

app.use('/api/utils', uploadRoute);

const port = process.env.PORT || 5002;
app.listen(port, async () => {
    console.log('Utils endpoint running on port: ',port);
})
import express from 'express';
import { createRazorpayOrder, verifyRazorpayPayment } from '../controllers/payment.js';
const route = express.Router();

route.post('/create', createRazorpayOrder);
route.post('/verify', verifyRazorpayPayment);

export default route;
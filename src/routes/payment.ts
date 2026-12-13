import express from 'express';
import { createRazorpayOrder, createStripeSession, verifyRazorpayPayment, verifyStripePayment } from '../controllers/payment.js';
const route = express.Router();

route.post('/create', createRazorpayOrder);
route.post('/verify', verifyRazorpayPayment);
route.post('/stripe/create', createStripeSession);
route.post('/stripe/verify', verifyStripePayment);

export default route;
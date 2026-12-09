import {Response, Request} from 'express';
import axios from 'axios';
import { razorpay } from '../config/razorpay.js';
import { verifyRazorpaySignature } from '../config/verifyRazorpay.js';
import { publishPaymentSuccess } from '../config/payment.producer.js';

export const createRazorpayOrder = async (req:Request, res: Response) => {
    const {orderId} = req.body;

    const {data} = await axios.get(`${process.env.RESTAURANT_SERVICE_URL}/api/order/payment/${orderId}`,{
        headers: {
            "x-internal-key": process.env.INTERNAL_SERVICE_KEY
        }
    });

    const razorpayOrder = await razorpay.orders.create({
        amount: data.amount,
        currency: data.currency,
        receipt: orderId
    })

    res.status(200).json({
        razorpayOrderId: razorpayOrder.id,
        key: process.env.RAZORPAY_TEST_API_KEY_ID
    })
}

export const verifyRazorpayPayment = async (req: Request, res: Response) => {
    const {razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId} = req.body;
    const isValid = verifyRazorpaySignature(razorpay_payment_id, razorpay_order_id, razorpay_signature);

    if(!isValid){
        return res.status(400).json({
            message: 'payment verification failed'
        })
    }

    await publishPaymentSuccess({
        paymentId: razorpay_payment_id,
        orderId,
        provider: 'razorpay'
    });

    res.status(200).json({
        message: 'payment verified successfully.'
    })
}
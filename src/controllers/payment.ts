import {Response, Request} from 'express';
import axios from 'axios';
import { razorpay } from '../config/razorpay.js';
import { verifyRazorpaySignature } from '../config/verifyRazorpay.js';
import { publishPaymentSuccess } from '../config/payment.producer.js';
import { stripe } from '../config/stripe.js';

export const createRazorpayOrder = async (req:Request, res: Response) => {
    const {orderId} = req.body;

    const {data} = await axios.get(`${process.env.RESTAURANT_SERVICE_URL}/api/order/payment/${orderId}`,{
        headers: {
            "x-internal-key": process.env.INTERNAL_SERVICE_KEY
        }
    });

    const razorpayOrder = await razorpay.orders.create({
        amount: data.amount*100,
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
    console.log('payemnt verification: ',isValid)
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

export const createStripeSession  = async (req: Request, res: Response) => {
    try{
        const {orderId} = req.body;

        const {data} = await axios.get(`${process.env.RESTAURANT_SERVICE_URL}/api/order/payment/${orderId}`,{
            headers: {
                "x-internal-key": process.env.INTERNAL_SERVICE_KEY
            }
        });

        const session = await stripe.checkout.sessions.create({
            allowed_payment_method_types: ['card'],
            line_items: [
            {
            price_data: {
                currency: 'inr',
                product_data: {
                name: 'Tomato Food Order',
                },
                unit_amount: data.amount * 100,
            },
            quantity: 1,
            },
        ],
        mode: 'payment',
        success_url: `http://localhost:5173/paymentsuccess-stripe?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `http://localhost:5173/checkout`,
        metadata: {
            orderId: orderId,
        },
        })

        res.status(200).json({ url: session.url, sessionId: session.id });
    }
    catch(error){
        console.log('stripe create error:', error);
        res.status(400).json({ message: 'failed to create stripe session' });
    }
}

export const verifyStripePayment = async (req: Request, res: Response) => {
    try{
        const {sessionId} = req.body;
        const session = await stripe.checkout.sessions.retrieve(sessionId);

        if(session.payment_status !== 'paid'){
            return res.status(400).json({ message: 'payment not completed session not found.' });
        }

        await publishPaymentSuccess({
            orderId: session.metadata?.orderId!,
            paymentId:session.id,
            provider: 'stripe'
        })

        res.status(200).json({
            message: 'payment verfied successfully.'
        })
    }
    catch(error){
        console.log('stripe verify error:', error);
        res.status(400).json({ message: 'stripe verification failed' })
    }
}
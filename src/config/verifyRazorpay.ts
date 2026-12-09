import crypto from 'crypto'

export const verifyRazorpaySignature = (
    paymentId: string,
    orderId: string,
    signature: string
) => {
    const body = `${paymentId}|${orderId}`;
    const expectedSignature = crypto
                                .createHmac('sha256', process.env.RAZORPAY_TEST_API_SECRET!)
                                .update(body)
                                .digest('hex');
                                
    return expectedSignature === signature;
}
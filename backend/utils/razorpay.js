const Razorpay = require('razorpay');
const crypto = require('crypto');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

/* ==============================
   CREATE ORDER (FIXED)
================================ */
exports.createOrder = async (amount, currency = 'INR', receipt = null) => {
  try {
    // ✅ FORCE NUMBER & CLEAN INPUT
    const cleanAmount = Number(amount);

    if (isNaN(cleanAmount)) {
      throw new Error('Invalid amount format');
    }

    if (cleanAmount < 1) {
      throw new Error('Minimum amount is ₹1');
    }

    if (cleanAmount > 500000) {
      throw new Error('Maximum amount in test mode is ₹5,00,000');
    }

    // ✅ CONVERT TO PAISE (SAFE)
    const amountInPaise = Math.round(cleanAmount * 100);

    console.log('Razorpay Order Amount (₹):', cleanAmount);
    console.log('Razorpay Order Amount (Paise):', amountInPaise);

    const options = {
      amount: amountInPaise,
      currency,
      receipt: receipt || `receipt_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      payment_capture: 1
    };

    const order = await razorpay.orders.create(options);

    return { success: true, order };

  } catch (error) {
    console.error('❌ Razorpay order creation error:', error);
    return {
      success: false,
      message: error.message || 'Failed to create Razorpay order'
    };
  }
};

/* ==============================
   VERIFY PAYMENT (OK)
================================ */
exports.verifyPayment = (orderId, paymentId, signature) => {
  try {
    const body = `${orderId}|${paymentId}`;

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    return expectedSignature === signature;
  } catch (error) {
    console.error('Payment verification error:', error);
    return false;
  }
};

/* ==============================
   GET PAYMENT DETAILS (OK)
================================ */
exports.getPaymentDetails = async (paymentId) => {
  try {
    const payment = await razorpay.payments.fetch(paymentId);
    return { success: true, payment };
  } catch (error) {
    console.error('Get payment details error:', error);
    return { success: false, message: error.message };
  }
};

/* ==============================
   REFUND PAYMENT (FIXED)
================================ */
exports.refundPayment = async (paymentId, amount) => {
  try {
    const cleanAmount = Number(amount);

    if (isNaN(cleanAmount) || cleanAmount <= 0) {
      throw new Error('Invalid refund amount');
    }

    const refund = await razorpay.payments.refund(paymentId, {
      amount: Math.round(cleanAmount * 100)
    });

    return { success: true, refund };
  } catch (error) {
    console.error('Refund error:', error);
    return { success: false, message: error.message };
  }
};

// testRazorpay.js

// Load dotenv first

require('dotenv').config(); // loads .env from same folder as this script

const Razorpay = require('razorpay');

// 🔹 DEBUG: Check if keys are loaded
console.log('RAZORPAY_KEY_ID:', process.env.RAZORPAY_KEY_ID);
console.log('RAZORPAY_KEY_SECRET:', process.env.RAZORPAY_KEY_SECRET);

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  console.error('❌ Razorpay keys not found. Check your .env file!');
  process.exit(1);
}

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Test order creation
async function testOrder(amountInRupees = 10) {
  try {
    console.log('🔧 Creating Razorpay order with amount (INR):', amountInRupees);

    const amountInPaise = Math.round(Number(amountInRupees) * 100); // Razorpay expects paise

    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: `test_rcpt_${Date.now()}`,
      payment_capture: 1,
    };

    console.log('📦 Order options being sent to Razorpay:', options);

    const order = await razorpay.orders.create(options);

    console.log('✅ Razorpay order created successfully!');
    console.log('Order ID:', order.id);
    console.log('Order amount (paise):', order.amount);
    console.log('Order status:', order.status);
  } catch (error) {
    console.error('❌ Razorpay API Error full:', error);
    if (error?.statusCode) console.error('Status code:', error.statusCode);
    if (error?.description) console.error('Description:', error.description);
    if (error?.message) console.error('Message:', error.message);
  }
}

// Run test with ₹10
testOrder(100000);

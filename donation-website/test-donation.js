const axios = require('axios');
import hel from '../images/hel.jpg';
import edu from '../images/edu.jpg';
import banner from '../images/banner.png';
import vol from '../images/vol.jpg';
async function testDonation() {
  const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
      'Authorization': 'Bearer YOUR_JWT_TOKEN_HERE'
    }
  });

  try {
    // 1. Create donation order
    console.log('Testing donation creation...');
    const orderResponse = await api.post('/donation/create-order', {
      amount: 1000, // ₹10
      category: 'education',
      name: 'Test User',
      email: 'test@example.com',
      mobile: '9876543210',
      isAnonymous: false,
      isMonthly: false
    });

    console.log('✅ Order created:', orderResponse.data);
    
    // 2. Test verification (simulated)
    if (orderResponse.data.success) {
      console.log('\n✅ Backend is working correctly!');
      console.log('Order ID:', orderResponse.data.order.id);
      console.log('Donation ID:', orderResponse.data.donation.id);
      console.log('Tracking ID:', orderResponse.data.donation.trackingId);
    }
  } catch (error) {
    console.error('❌ Test failed:');
    console.error('Status:', error.response?.status);
    console.error('Data:', error.response?.data);
    console.error('Message:', error.message);
  }
}

testDonation();
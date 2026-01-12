const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');

// ============================
// ENV FILE CONFIGURATION FIX
// ============================
console.log('🔍 Checking .env file configuration...');
console.log('Current directory:', __dirname);

// Multiple paths to check for .env file
const envPaths = [
  path.join(__dirname, '.env'),
  path.join(process.cwd(), '.env'),
  path.join(__dirname, '..', '.env'),
  path.join(__dirname, '..', '..', '.env')
];

let envLoaded = false;
for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    console.log(`✅ Found .env file at: ${envPath}`);
    require('dotenv').config({ path: envPath });
    envLoaded = true;
    break;
  }
}

if (!envLoaded) {
  console.error('❌ .env file not found in any of these locations:');
  envPaths.forEach(p => console.log(`   - ${p}`));
  console.log('📝 Creating a sample .env file...');
  
  // Create a sample .env file
  const sampleEnv = `# Email Configuration
EMAIL_USER=helpurbuddy@gmail.com
EMAIL_PASSWORD=your_app_password_here  # Use App Password, not regular password
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587

# Server Configuration
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# MongoDB
MONGO_URI=mongodb://127.0.0.1:27017/Donation

# JWT
JWT_SECRET=your_jwt_secret_here

# Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Razorpay (Test Mode)
RAZORPAY_KEY_ID=rzp_test_your_key
RAZORPAY_KEY_SECRET=your_secret_key`;

  fs.writeFileSync(path.join(__dirname, '.env'), sampleEnv);
  console.log('✅ Sample .env file created. Please update with your actual credentials.');
  require('dotenv').config({ path: path.join(__dirname, '.env') });
}

// ============================
// DEBUG ENVIRONMENT VARIABLES
// ============================
console.log('\n🔍 Checking loaded environment variables:');
console.log('- EMAIL_USER:', process.env.EMAIL_USER ? `"${process.env.EMAIL_USER}"` : '❌ NOT SET');
console.log('- EMAIL_HOST:', process.env.EMAIL_HOST || '❌ NOT SET');
console.log('- EMAIL_PORT:', process.env.EMAIL_PORT || '❌ NOT SET');
console.log('- EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '✅ SET (hidden)' : '❌ NOT SET');
console.log('- NODE_ENV:', process.env.NODE_ENV || 'development');

// Validate required email configuration
const missingVars = [];
if (!process.env.EMAIL_USER) missingVars.push('EMAIL_USER');
if (!process.env.EMAIL_HOST) missingVars.push('EMAIL_HOST');
if (!process.env.EMAIL_PORT) missingVars.push('EMAIL_PORT');
if (!process.env.EMAIL_PASSWORD) missingVars.push('EMAIL_PASSWORD');

if (missingVars.length > 0) {
  console.error('\n❌ Missing required environment variables:');
  missingVars.forEach(v => console.log(`   - ${v}`));
  console.log('\n💡 Please update your .env file with these variables.');
}

// ============================
// EMAIL TRANSPORTER CONFIGURATION
// ============================
const createTransporter = () => {
  try {
    console.log('\n🔧 Creating email transporter...');
    
    const config = {
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
      tls: {
        rejectUnauthorized: false, // For self-signed certificates
        ciphers: 'SSLv3',
        minVersion: 'TLSv1.2'
      },
      connectionTimeout: 10000, // 10 seconds
      greetingTimeout: 10000,
      socketTimeout: 10000,
      debug: process.env.NODE_ENV === 'development',
      logger: process.env.NODE_ENV === 'development'
    };

    console.log('📧 Transporter configuration:');
    console.log(`   Host: ${config.host}`);
    console.log(`   Port: ${config.port}`);
    console.log(`   Secure: ${config.secure}`);
    console.log(`   User: ${config.auth.user}`);
    
    return nodemailer.createTransport(config);
  } catch (error) {
    console.error('❌ Error creating transporter:', error.message);
    throw error;
  }
};

// Initialize transporter
let transporter = createTransporter();

// ============================
// EMAIL CONNECTION TEST
// ============================
const testConnection = async () => {
  try {
    console.log('\n🔌 Testing email server connection...');
    
    // First, verify credentials
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      throw new Error('Email credentials not configured');
    }

    console.log('📡 Attempting to connect to SMTP server...');
    const isConnected = await transporter.verify();
    
    if (isConnected) {
      console.log('✅ Email server connection successful!');
      console.log('📧 Server is ready to send messages');
      
      // Send a test email
      console.log('📤 Sending test email...');
      const testResult = await transporter.sendMail({
        from: `"ELPURBUDDY Foundation" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_USER, // Send test to yourself
        subject: '✅ Email Server Test - Successful',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #10B981;">Email Server Test Successful!</h2>
            <p>Your email server configuration is working correctly.</p>
            <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
            <p><strong>Server:</strong> ${process.env.EMAIL_HOST}:${process.env.EMAIL_PORT}</p>
            <hr>
            <p style="color: #6B7280; font-size: 12px;">
              ELPURBUDDY Foundation Email System
            </p>
          </div>
        `
      });
      console.log('✅ Test email sent successfully!');
      console.log(`📧 Message ID: ${testResult.messageId}`);
      return true;
    }
  } catch (error) {
    console.error('\n❌ Email connection test failed:', error.message);
    
    // Detailed error analysis
    if (error.code === 'EAUTH') {
      console.error('\n🔐 AUTHENTICATION ERROR DETAILS:');
      console.error('   • Wrong email or password');
      console.error('   • If using Gmail, you might need:');
      console.error('     1. Enable 2-Step Verification');
      console.error('     2. Create an "App Password" (not your regular password)');
      console.error('     3. Use that app password in EMAIL_PASSWORD');
      console.error('   • Steps to create App Password:');
      console.error('     1. Go to https://myaccount.google.com/security');
      console.error('     2. Enable 2-Step Verification (if not already)');
      console.error('     3. Under "Signing in to Google", select "App passwords"');
      console.error('     4. Generate a new app password for "Mail"');
      console.error('     5. Use the 16-character password generated');
    } else if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT') {
      console.error('\n🌐 CONNECTION ERROR DETAILS:');
      console.error('   • Check if SMTP port is blocked by firewall');
      console.error('   • For Gmail, try port 587 (TLS) or 465 (SSL)');
      console.error('   • Check if your ISP blocks SMTP ports');
      console.error('   • Try using a VPN if you\'re on a restricted network');
    } else if (error.code === 'ENOTFOUND') {
      console.error('\n🔍 DNS ERROR:');
      console.error(`   • Cannot find SMTP host: ${process.env.EMAIL_HOST}`);
      console.error('   • Check if EMAIL_HOST is correct');
    }
    
    console.log('\n🔄 Attempting alternative configuration...');
    
    // Try alternative Gmail configuration
    try {
      const altConfig = {
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD
        }
      };
      
      console.log('🔄 Trying Gmail service configuration...');
      transporter = nodemailer.createTransport(altConfig);
      
      // Test again with new config
      await transporter.verify();
      console.log('✅ Alternative configuration worked!');
      return true;
    } catch (altError) {
      console.error('❌ Alternative configuration also failed:', altError.message);
      return false;
    }
  }
};

// Call test connection
testConnection().then(success => {
  if (success) {
    console.log('\n🎉 Email service initialized successfully!');
  } else {
    console.log('\n⚠️  Email service initialized with issues. Check logs above.');
  }
});

// ============================
// EMAIL SENDING FUNCTION
// ============================
const sendEmail = async (mailOptions, type = 'General') => {
  try {
    // Ensure transporter is ready
    if (!transporter) {
      transporter = createTransporter();
    }

    // Verify connection before sending
    try {
      await transporter.verify();
    } catch (error) {
      console.log('🔄 Reconnecting email transporter...');
      transporter = createTransporter();
      await transporter.verify();
    }

    // Set default from field
    if (!mailOptions.from) {
      mailOptions.from = `"ELPURBUDDY Foundation" <${process.env.EMAIL_USER}>`;
    }

    // Add tracking headers
    mailOptions.headers = mailOptions.headers || {};
    mailOptions.headers['X-ELPURBUDDY-TYPE'] = type;
    mailOptions.headers['X-ELPURBUDDY-DATE'] = new Date().toISOString();

    console.log(`📤 Sending ${type} email to: ${mailOptions.to}`);
    const info = await transporter.sendMail(mailOptions);
    
    console.log(`✅ ${type} email sent successfully!`);
    console.log(`📧 Message ID: ${info.messageId}`);
    console.log(`📨 Response: ${info.response || 'No response from server'}`);
    
    return { 
      success: true, 
      messageId: info.messageId,
      response: info.response 
    };
  } catch (error) {
    console.error(`❌ ${type} email sending failed:`, error.message);
    
    // Detailed error handling
    const errorDetails = {
      message: error.message,
      code: error.code,
      command: error.command,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    };

    // Try to resend with simpler configuration
    if (error.code === 'EAUTH' || error.code === 'ECONNECTION') {
      console.log('🔄 Attempting to resend with simplified configuration...');
      
      try {
        // Create a simple transporter
        const simpleTransporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 587,
          secure: false,
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD
          }
        });

        const retryInfo = await simpleTransporter.sendMail(mailOptions);
        console.log(`✅ Email sent on retry! Message ID: ${retryInfo.messageId}`);
        return { 
          success: true, 
          messageId: retryInfo.messageId,
          retry: true 
        };
      } catch (retryError) {
        console.error('❌ Retry also failed:', retryError.message);
      }
    }
    
    throw new Error(`Failed to send ${type.toLowerCase()} email: ${error.message}`);
  }
};

// ============================
// EMAIL TEMPLATE FUNCTIONS
// ============================

// Send OTP Email
exports.sendOTPEmail = async (email, otp, type = 'register') => {
  try {
    let subject, html;

    const otpBox = `
      <div style="text-align:center;margin:30px 0">
        <div style="font-size:32px;font-weight:bold;letter-spacing:10px;
          color:#FF6B35;background:#FFF0E8;padding:15px 30px;
          border-radius:8px;display:inline-block">
          ${otp}
        </div>
      </div>
    `;

    switch (type) {
      case 'register':
        subject = 'Verify Your Email - ELPURBUDDY Foundation';
        html = `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
            <div style="text-align:center;margin-bottom:30px">
              <h2 style="color:#FF6B35">Welcome to ELPURBUDDY Foundation</h2>
            </div>
            <p>Hello,</p>
            <p>Thank you for registering. Please use the OTP below to verify your email address:</p>
            ${otpBox}
            <p><strong>This OTP is valid for 10 minutes.</strong></p>
            <p>If you didn't create an account, please ignore this email.</p>
            <hr style="border:none;border-top:1px solid #eee;margin:20px 0">
            <p style="color:#666;font-size:12px">
              ELPURBUDDY Foundation<br>
              Making a difference together
            </p>
          </div>
        `;
        break;

      case 'forgot':
        subject = 'Password Reset Request - ELPURBUDDY Foundation';
        html = `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
            <div style="text-align:center;margin-bottom:30px">
              <h2 style="color:#FF6B35">Password Reset Request</h2>
            </div>
            <p>Hello,</p>
            <p>We received a request to reset your password. Use the OTP below to proceed:</p>
            ${otpBox}
            <p><strong>This OTP is valid for 10 minutes.</strong></p>
            <p>If you didn't request a password reset, please ignore this email.</p>
            <hr style="border:none;border-top:1px solid #eee;margin:20px 0">
            <p style="color:#666;font-size:12px">
              ELPURBUDDY Foundation<br>
              Making a difference together
            </p>
          </div>
        `;
        break;

      default:
        subject = 'Your OTP - ELPURBUDDY Foundation';
        html = `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
            <p>Hello,</p>
            <p>Use the OTP below to continue:</p>
            ${otpBox}
            <p><strong>This OTP is valid for 10 minutes.</strong></p>
            <hr style="border:none;border-top:1px solid #eee;margin:20px 0">
            <p style="color:#666;font-size:12px">
              ELPURBUDDY Foundation<br>
              Making a difference together
            </p>
          </div>
        `;
    }

    const mailOptions = {
      from: `"ELPURBUDDY Foundation" <${process.env.EMAIL_USER}>`,
      to: email,
      subject,
      html,
    };

    return await sendEmail(mailOptions, 'OTP');
  } catch (error) {
    console.error('❌ OTP email error:', error.message);
    return { 
      success: false, 
      error: error.message,
      type: 'OTP' 
    };
  }
};

// Send Welcome Email
exports.sendWelcomeEmail = async (email, name) => {
  try {
    const mailOptions = {
      from: `"ELPURBUDDY Foundation" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Welcome to ELPURBUDDY Foundation!',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
          <div style="text-align:center;margin-bottom:30px">
            <h2 style="color:#FF6B35">Welcome, ${name}!</h2>
          </div>
          <p>Congratulations! Your account has been successfully verified.</p>
          <p>You can now access all features of ELPURBUDDY Foundation and start making a difference.</p>
          <div style="text-align:center;margin:30px 0">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}"
               style="display:inline-block;background:#FF6B35;color:#fff;
               padding:12px 24px;text-decoration:none;border-radius:6px;
               font-weight:bold;font-size:16px">
              Explore Causes
            </a>
          </div>
          <hr style="border:none;border-top:1px solid #eee;margin:20px 0">
          <p style="color:#666;font-size:12px">
            ELPURBUDDY Foundation<br>
            Making a difference together
          </p>
        </div>
      `,
    };

    return await sendEmail(mailOptions, 'Welcome');
  } catch (error) {
    console.error('❌ Welcome email error:', error.message);
    return { 
      success: false, 
      error: error.message,
      type: 'Welcome' 
    };
  }
};

// Send Volunteer Status Email
exports.sendVolunteerStatusEmail = async (email, name, status, volunteerType, reason = '') => {
  try {
    let subject, html;

    const statusConfig = {
      approved: {
        subject: 'Congratulations! Your Volunteer Application is Approved',
        color: '#10B981',
        icon: '✅',
        message: `Your application for <strong>${volunteerType}</strong> volunteer has been approved. Welcome to the ELPURBUDDY Foundation volunteer team!`,
        nextSteps: `
          <p><strong>Next Steps:</strong></p>
          <ul style="margin:10px 0;padding-left:20px">
            <li>You will receive an orientation schedule via email</li>
            <li>Check your dashboard for upcoming volunteer opportunities</li>
            <li>Join our volunteer WhatsApp group for updates</li>
          </ul>
        `
      },
      rejected: {
        subject: 'Update on Your Volunteer Application',
        color: '#EF4444',
        icon: '❌',
        message: `Your application for <strong>${volunteerType}</strong> volunteer has been reviewed.`,
        nextSteps: `
          <p><strong>Reason:</strong> ${reason || 'Based on our current requirements and evaluation criteria.'}</p>
          <p>You can apply again after 3 months or consider other ways to support our cause.</p>
        `
      },
      cancelled: {
        subject: 'Your Volunteer Application Has Been Cancelled',
        color: '#6B7280',
        icon: '⏸️',
        message: `Your application for <strong>${volunteerType}</strong> volunteer has been cancelled.`,
        nextSteps: reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''
      }
    };

    const config = statusConfig[status] || statusConfig.rejected;

    html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
        <div style="text-align:center;margin-bottom:30px">
          <h2 style="color:#FF6B35;margin-bottom:10px">ELPURBUDDY Foundation</h2>
          <div style="font-size:48px;margin:20px 0">${config.icon}</div>
        </div>
        
        <h3 style="color:${config.color};margin-bottom:20px">${config.subject}</h3>
        
        <p>Dear <strong>${name}</strong>,</p>
        
        ${config.message}
        
        ${config.nextSteps}
        
        <div style="background:#F9FAFB;padding:20px;border-radius:8px;margin:30px 0">
          <p style="margin:0"><strong>Application Details:</strong></p>
          <p style="margin:5px 0">Status: <span style="color:${config.color};font-weight:bold">${status.toUpperCase()}</span></p>
          <p style="margin:5px 0">Volunteer Type: ${volunteerType}</p>
          <p style="margin:5px 0">Date: ${new Date().toLocaleDateString()}</p>
        </div>
        
        <div style="text-align:center;margin:30px 0">
          <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard"
             style="display:inline-block;background:#FF6B35;color:#fff;
             padding:12px 24px;text-decoration:none;border-radius:6px;
             font-weight:bold;font-size:16px">
            View Dashboard
          </a>
        </div>
        
        <hr style="border:none;border-top:1px solid #eee;margin:20px 0">
        
        <p style="color:#666;font-size:12px;text-align:center">
          Need help? Contact us at founder@elpurbuddy.org or call +91 8069169691<br><br>
          ELPURBUDDY Foundation<br>
          Making a difference together
        </p>
      </div>
    `;

    const mailOptions = {
      from: `"ELPURBUDDY Foundation Volunteer Team" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: config.subject,
      html,
    };

    return await sendEmail(mailOptions, 'Volunteer Status');
  } catch (error) {
    console.error('❌ Volunteer status email error:', error.message);
    return { 
      success: false, 
      error: error.message,
      type: 'Volunteer Status' 
    };
  }
};

// Send Donation Confirmation Email
exports.sendDonationConfirmation = async (donationData) => {
  try {
    const { name, email, amount, trackingId, category, impactDetails, receiptUrl } = donationData;
    
    const categoryInfo = {
      education: {
        icon: '📚',
        title: 'Education Support',
        description: 'Your contribution will help provide education materials and support to underprivileged children.'
      },
      healthcare: {
        icon: '🏥',
        title: 'Healthcare Support',
        description: 'Your contribution will help provide medical care and support to those in need.'
      },
      stray_dog: {
        icon: '🐕',
        title: 'Animal Welfare Support',
        description: 'Your contribution will help feed and care for stray animals.'
      },
      other: {
        icon: '❤️',
        title: 'General Support',
        description: 'Your contribution will help support various charitable activities.'
      }
    };

    const info = categoryInfo[category] || categoryInfo.other;

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
        <div style="text-align:center;margin-bottom:30px">
          <div style="font-size:48px;margin:20px 0">${info.icon}</div>
          <h2 style="color:#FF6B35;margin-bottom:10px">Thank You for Your Donation!</h2>
          <p style="color:#666">Your generosity is making a difference</p>
        </div>
        
        <div style="background:#F9FAFB;padding:25px;border-radius:12px;margin-bottom:30px">
          <h3 style="color:#374151;margin-top:0">${info.title}</h3>
          <p>${info.description}</p>
          
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:15px;margin:20px 0">
            <div>
              <p style="margin:0;color:#6B7280;font-size:14px">Donation Amount</p>
              <p style="margin:5px 0;font-size:28px;font-weight:bold;color:#10B981">₹${amount}</p>
            </div>
            <div>
              <p style="margin:0;color:#6B7280;font-size:14px">Tracking ID</p>
              <p style="margin:5px 0;font-size:16px;font-weight:bold;color:#374151">${trackingId}</p>
            </div>
          </div>
          
          <div style="background:#EFF6FF;padding:15px;border-radius:8px;margin-top:20px">
            <p style="margin:0;color:#1E40AF;font-weight:bold">
              <span style="font-size:20px">✨</span> ${impactDetails?.description || 'Your donation is making a positive impact!'}
            </p>
          </div>
        </div>
        
        <div style="background:#FEF3C7;padding:20px;border-radius:8px;margin-bottom:30px">
          <h4 style="color:#92400E;margin-top:0">📋 Next Steps</h4>
          <ol style="margin:10px 0;padding-left:20px;color:#92400E">
            <li>Your donation is now being processed</li>
            <li>You will receive updates on how your donation is being used</li>
            <li>Tax receipt (80G) will be available for download</li>
            <li>Track your donation status in your dashboard</li>
          </ol>
        </div>
        
        <div style="text-align:center;margin:30px 0">
          ${receiptUrl ? `
          <a href="${receiptUrl}"
             style="display:inline-block;background:#FF6B35;color:#fff;
             padding:14px 28px;text-decoration:none;border-radius:8px;
             font-weight:bold;font-size:16px;margin:10px">
            Download Tax Receipt
          </a>
          ` : ''}
          <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/donations"
             style="display:inline-block;background:#374151;color:#fff;
             padding:14px 28px;text-decoration:none;border-radius:8px;
             font-weight:bold;font-size:16px;margin:10px">
            View in Dashboard
          </a>
        </div>
        
        <div style="border-top:1px solid #E5E7EB;padding-top:20px;margin-top:30px">
          <h4 style="color:#374151">📊 Your Impact</h4>
          <p>With your donation of ₹${amount}, you are helping us:</p>
          <ul style="color:#4B5563">
            <li>Provide ${impactDetails?.livesImpacted || Math.ceil(amount/100)} ${category === 'education' ? 'children' : category === 'stray_dog' ? 'animals' : 'people'} with support</li>
            <li>Create sustainable change in communities</li>
            <li>Make a tangible difference in lives</li>
          </ul>
        </div>
        
        <hr style="border:none;border-top:1px solid #eee;margin:30px 0">
        
        <p style="color:#666;font-size:12px;text-align:center">
          <strong>Need Assistance?</strong><br>
          Email: founder@elpurbuddy.org | Phone: +91 8069169691<br>
          WhatsApp: +91 9790927575<br><br>
          ELPURBUDDY Foundation<br>
          Registration No: [Your Registration Number]<br>
          80G Approved • FCRA Registered • 12A Registered
        </p>
      </div>
    `;

    const mailOptions = {
      from: `"ELPURBUDDY Foundation Donations" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Thank You for Your ₹${amount} Donation! - Tracking ID: ${trackingId}`,
      html,
    };

    return await sendEmail(mailOptions, 'Donation Confirmation');
  } catch (error) {
    console.error('❌ Donation confirmation email error:', error.message);
    return { 
      success: false, 
      error: error.message,
      type: 'Donation Confirmation' 
    };
  }
};

// Send Donation Update Email
exports.sendDonationUpdate = async (updateData) => {
  try {
    const { email, name, trackingId, oldStatus, newStatus, notes, message, beneficiary, imageCount, receiptUrl, certificateNo } = updateData;
    
    let subject, html, actionText, actionUrl;
    const amount = updateData.amount || '---';
    const category = updateData.category || 'general';

    if (beneficiary) {
      subject = `Your Donation Has Been Assigned to a Beneficiary - ${trackingId}`;
      actionText = 'View Beneficiary Details';
      actionUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/profile`;
      
      html = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
          <div style="text-align:center;margin-bottom:30px">
            <h2 style="color:#FF6B35;margin-bottom:10px">Beneficiary Assigned!</h2>
            <p style="color:#666">Tracking ID: ${trackingId}</p>
          </div>
          
          <div style="background:#F9FAFB;padding:25px;border-radius:12px;margin-bottom:30px">
            <h3 style="color:#374151;margin-top:0">Your donation has been assigned to help:</h3>
            <div style="background:#F0F9FF;padding:15px;border-radius:8px;margin:15px 0">
              <p style="margin:0"><strong>Name:</strong> ${beneficiary.name}</p>
              <p style="margin:5px 0"><strong>Location:</strong> ${beneficiary.location}</p>
              ${beneficiary.age ? `<p style="margin:5px 0"><strong>Age:</strong> ${beneficiary.age}</p>` : ''}
              ${beneficiary.details ? `<p style="margin:5px 0"><strong>Details:</strong> ${beneficiary.details}</p>` : ''}
            </div>
          </div>
      `;
    } else if (imageCount) {
      subject = `Photos Added to Your Donation - ${trackingId}`;
      actionText = 'View Photos';
      actionUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/profile`;
      
      html = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
          <div style="text-align:center;margin-bottom:30px">
            <h2 style="color:#FF6B35;margin-bottom:10px">Photos Uploaded!</h2>
            <p style="color:#666">Tracking ID: ${trackingId}</p>
          </div>
          
          <div style="background:#F9FAFB;padding:25px;border-radius:12px;margin-bottom:30px">
            <h3 style="color:#374151;margin-top:0">New photos have been uploaded</h3>
            <p>You can now see how your contribution is making a difference!</p>
            <p><strong>${imageCount} new photo${imageCount > 1 ? 's' : ''} added.</strong></p>
          </div>
      `;
    } else if (receiptUrl) {
      subject = `Your Tax Receipt is Ready - ${trackingId}`;
      actionText = 'Download Receipt';
      actionUrl = receiptUrl;
      
      html = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
          <div style="text-align:center;margin-bottom:30px">
            <h2 style="color:#FF6BUDDY">Tax Receipt Ready!</h2>
            <p style="color:#666">Tracking ID: ${trackingId}</p>
          </div>
          
          <div style="background:#F9FAFB;padding:25px;border-radius:12px;margin-bottom:30px">
            <h3 style="color:#374151;margin-top:0">Your 80G tax exemption certificate is available</h3>
            <p>Your tax receipt for donation ${trackingId} is now available for download.</p>
            <p><strong>Certificate Number:</strong> ${certificateNo || 'Not assigned'}</p>
            <p>You can use this receipt while filing your Income Tax Returns.</p>
          </div>
      `;
    } else if (newStatus) {
      subject = `Donation Status Updated - ${trackingId}`;
      actionText = 'View Donation Status';
      actionUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/profile`;
      
      html = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
          <div style="text-align:center;margin-bottom:30px">
            <h2 style="color:#FF6B35;margin-bottom:10px">Status Updated</h2>
            <p style="color:#666">Tracking ID: ${trackingId}</p>
          </div>
          
          <div style="background:#F9FAFB;padding:25px;border-radius:12px;margin-bottom:30px">
            <h3 style="color:#374151;margin-top:0">Donation status has been updated</h3>
            <p><strong>From:</strong> ${oldStatus || 'Unknown'}</p>
            <p><strong>To:</strong> <span style="color:#10B981;font-weight:bold">${newStatus}</span></p>
            ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}
          </div>
      `;
    } else {
      subject = `Update on Your Donation - ${trackingId}`;
      actionText = 'View Details';
      actionUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/profile`;
      
      html = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
          <div style="text-align:center;margin-bottom:30px">
            <h2 style="color:#FF6B35;margin-bottom:10px">Donation Update</h2>
            <p style="color:#666">Tracking ID: ${trackingId}</p>
          </div>
          
          <div style="background:#F9FAFB;padding:25px;border-radius:12px;margin-bottom:30px">
            <h3 style="color:#374151;margin-top:0">${message || 'There is an update regarding your donation'}</h3>
            <div style="background:#EFF6FF;padding:15px;border-radius:8px;margin-top:20px">
              <p style="margin:0;color:#1E40AF">
                <strong>Donation Details:</strong><br>
                Amount: ₹${amount} | Category: ${category}
              </p>
            </div>
          </div>
      `;
    }

    // Add common footer and action button
    html += `
      <div style="text-align:center;margin:30px 0">
        <a href="${actionUrl}"
           style="display:inline-block;background:#FF6B35;color:#fff;
           padding:14px 28px;text-decoration:none;border-radius:8px;
           font-weight:bold;font-size:16px">
          ${actionText}
        </a>
      </div>
      
      <hr style="border:none;border-top:1px solid #eee;margin:30px 0">
      
      <p style="color:#666;font-size:12px;text-align:center">
        This is an automated message. Please do not reply to this email.<br>
        For any queries, contact us at founder@elpurbuddy.org<br><br>
        ELPURBUDDY Foundation<br>
        Making a difference together
      </p>
    </div>`;

    const mailOptions = {
      from: `"ELPURBUDDY Foundation" <${process.env.EMAIL_USER}>`,
      to: email,
      subject,
      html,
    };

    return await sendEmail(mailOptions, 'Donation Update');
  } catch (error) {
    console.error('❌ Donation update email error:', error.message);
    return { 
      success: false, 
      error: error.message,
      type: 'Donation Update' 
    };
  }
};

// Test email function
exports.testEmail = async (toEmail) => {
  try {
    const mailOptions = {
      from: `"ELPURBUDDY Foundation" <${process.env.EMAIL_USER}>`,
      to: toEmail || process.env.EMAIL_USER,
      subject: 'Test Email from ELPURBUDDY Foundation',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
          <h2 style="color:#10B981;text-align:center">✅ Test Email Successful!</h2>
          <p>If you're reading this, your email configuration is working correctly.</p>
          <div style="background:#F3F4F6;padding:15px;border-radius:8px;margin:20px 0">
            <p><strong>Server Time:</strong> ${new Date().toLocaleString()}</p>
            <p><strong>Environment:</strong> ${process.env.NODE_ENV || 'development'}</p>
            <p><strong>Email Server:</strong> ${process.env.EMAIL_HOST}:${process.env.EMAIL_PORT}</p>
            <p><strong>From Email:</strong> ${process.env.EMAIL_USER}</p>
          </div>
          <hr style="border:none;border-top:1px solid #eee;margin:20px 0">
          <p style="color:#666;font-size:12px">
            ELPURBUDDY Foundation Donation System<br>
            This is a test email to verify email server configuration.
          </p>
        </div>
      `,
    };

    return await sendEmail(mailOptions, 'Test');
  } catch (error) {
    console.error('❌ Test email error:', error.message);
    return { 
      success: false, 
      error: error.message 
    };
  }
};

// Email service status
exports.getEmailStatus = async () => {
  try {
    const isConnected = await transporter.verify();
    return {
      success: true,
      connected: isConnected,
      emailUser: process.env.EMAIL_USER,
      emailHost: process.env.EMAIL_HOST,
      emailPort: process.env.EMAIL_PORT,
      envLoaded: envLoaded,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      success: false,
      connected: false,
      error: error.message,
      emailUser: process.env.EMAIL_USER,
      emailHost: process.env.EMAIL_HOST,
      envLoaded: envLoaded,
      timestamp: new Date().toISOString()
    };
  }
};
// Add these functions to your existing email service

exports.sendCampaignDonationConfirmation = async (donationData) => {
  const { name, email, amount, trackingId, campaignTitle, selectedPackages, mediaRequirements, date } = donationData;

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: `🎉 Thank You for Your Donation to ${campaignTitle}!`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e5e7eb; }
          .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e5e7eb; }
          .tracking-box { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; }
          .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; text-align: center; }
          .media-requirements { display: flex; gap: 10px; margin: 15px 0; }
          .media-badge { padding: 5px 10px; border-radius: 20px; font-size: 12px; }
          .badge-image { background: #3b82f6; color: white; }
          .badge-video { background: #10b981; color: white; }
          .badge-certificate { background: #f59e0b; color: white; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Thank You for Your Generous Donation!</h1>
            <p>Your contribution will make a real difference</p>
          </div>
          
          <div class="content">
            <p>Dear ${name},</p>
            
            <p>Thank you for your generous donation of <strong>₹${amount}</strong> to <strong>${campaignTitle}</strong>. Your support means the world to us and will help us continue our important work.</p>
            
            <div class="tracking-box">
              <h2 style="margin: 0; font-size: 24px;">📦 Your Tracking ID</h2>
              <p style="font-size: 32px; font-weight: bold; letter-spacing: 2px; margin: 10px 0;">${trackingId}</p>
              <p style="margin: 0; opacity: 0.9;">Use this ID to track your donation status</p>
            </div>
            
            <div class="info-box">
              <h3 style="margin-top: 0;">Donation Details</h3>
              <p><strong>Campaign:</strong> ${campaignTitle}</p>
              <p><strong>Amount:</strong> ₹${amount}</p>
              <p><strong>Date:</strong> ${new Date(date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p><strong>Payment Status:</strong> ✅ Completed</p>
              
              ${selectedPackages && selectedPackages.length > 0 ? `
                <h4 style="margin-bottom: 10px;">Selected Packages:</h4>
                <ul style="margin-top: 5px;">
                  ${selectedPackages.map(pkg => `<li>${pkg.packageName} (${pkg.mediaType}) - ₹${pkg.packagePrice}</li>`).join('')}
                </ul>
              ` : ''}
              
              ${mediaRequirements ? `
                <h4 style="margin-bottom: 10px; margin-top: 20px;">Media Requirements:</h4>
                <div class="media-requirements">
                  ${mediaRequirements.requiresImage ? '<span class="media-badge badge-image">📷 Image Required</span>' : ''}
                  ${mediaRequirements.requiresVideo ? '<span class="media-badge badge-video">🎥 Video Required</span>' : ''}
                  ${mediaRequirements.requiresCertificate ? '<span class="media-badge badge-certificate">📜 Certificate Required</span>' : ''}
                </div>
              ` : ''}
            </div>
            
            <div class="info-box">
              <h3 style="margin-top: 0;">Next Steps</h3>
              <p>1. Our team will start processing your donation within 24 hours</p>
              <p>2. We'll upload the requested media (photos/videos/certificates) as per your package selection</p>
              <p>3. You can track your donation status anytime using your Tracking ID</p>
              <p>4. You'll receive email updates at every important milestone</p>
            </div>
            
            <p>If you have any questions about your donation, please reply to this email or contact our support team.</p>
            
            <p>Once again, thank you for your generosity and support!</p>
            
            <p>Warm regards,<br>
            <strong>The ${process.env.APP_NAME || 'ELPURBUDDY FOUNDATION'} Team</strong></p>
          </div>
          
          <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
            <p>If you need assistance, please contact: ${process.env.SUPPORT_EMAIL || 'support@example.com'}</p>
            <p>&copy; ${new Date().getFullYear()} ${process.env.APP_NAME || 'ELPURBUDDY FOUNDATION'}. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  return transporter.sendMail(mailOptions);
};

exports.sendCampaignDonationUpdate = async (updateData) => {
  const { email, name, trackingId, message, newStatus, oldStatus, campaignTitle, mediaType, mediaUrl } = updateData;

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: `📦 Update on Your Donation ${trackingId}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e5e7eb; }
          .update-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e5e7eb; border-left: 4px solid #3b82f6; }
          .tracking-info { background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 15px 0; }
          .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; text-align: center; }
          .btn { display: inline-block; background: #3b82f6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 10px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Donation Status Update</h1>
            <p>Tracking ID: ${trackingId}</p>
          </div>
          
          <div class="content">
            <p>Dear ${name},</p>
            
            <div class="update-box">
              <h3 style="margin-top: 0;">${message || 'Update on your donation'}</h3>
              
              ${newStatus && oldStatus ? `
                <p><strong>Status Changed:</strong> ${oldStatus} → ${newStatus}</p>
              ` : ''}
              
              ${campaignTitle ? `<p><strong>Campaign:</strong> ${campaignTitle}</p>` : ''}
              
              ${mediaType ? `<p><strong>Media Type:</strong> ${mediaType}</p>` : ''}
              
              ${mediaUrl ? `
                <p><strong>Media Available:</strong> Yes</p>
                <a href="${mediaUrl}" class="btn" target="_blank">View ${mediaType}</a>
              ` : ''}
            </div>
            
            <div class="tracking-info">
              <h4 style="margin-top: 0;">Track Your Donation</h4>
              <p>You can track your donation status anytime using the link below:</p>
              <a href="${process.env.NEXTJS || process.env.CLIENT_URL}/profile" class="btn">Track Now</a>
            </div>
            
            <p>If you have any questions about this update, please contact our support team.</p>
            
            <p>Thank you for your continued support!</p>
            
            <p>Best regards,<br>
            <strong>The ${process.env.APP_NAME || 'ELPURBUDDY FOUNDATION'} Team</strong></p>
          </div>
          
          <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
            <p>&copy; ${new Date().getFullYear()} ${process.env.APP_NAME || 'ELPURBUDDY FOUNDATION'}</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  return transporter.sendMail(mailOptions);
};


// Send Password Change Email
exports.sendPasswordChangeEmail = async (email, name) => {
  try {
    const mailOptions = {
      from: `"ELPURBUDDY Foundation" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '✅ Your Password Has Been Changed',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="background: #10B981; color: white; padding: 15px; border-radius: 8px; display: inline-block;">
              <h2 style="margin: 0; font-size: 20px;">🔐 Password Changed Successfully</h2>
            </div>
          </div>
          
          <p>Hello <strong>${name}</strong>,</p>
          
          <p>This is to confirm that your password for ELPURBUDDY Foundation has been changed successfully.</p>
          
          <div style="background: #F3F4F6; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10B981;">
            <p style="margin: 0; color: #374151;">
              <strong>📅 Change Date:</strong> ${new Date().toLocaleString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
          
          <p><strong>If you did not make this change:</strong></p>
          <ul style="color: #6B7280;">
            <li>Immediately reset your password using the "Forgot Password" option</li>
            <li>Contact our support team at founder@elpurbuddy.org</li>
            <li>Check your account activity for any suspicious behavior</li>
          </ul>
          
          <div style="background: #FEF3C7; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; color: #92400E;">
              <strong>💡 Security Tip:</strong> Use a strong, unique password that you don't use for other accounts.
            </p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login"
               style="display: inline-block; background: #FF6B35; color: white; padding: 12px 24px; 
               text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
              Login to Your Account
            </a>
          </div>
          
          <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 30px 0;">
          
          <p style="color: #6B7280; font-size: 12px; text-align: center;">
            This is an automated security notification. Please do not reply to this email.<br>
            If you have any questions, contact our support team at founder@elpurbuddy.org<br><br>
            ELPURBUDDY Foundation<br>
            Making a difference together
          </p>
        </div>
      `,
    };

    return await sendEmail(mailOptions, 'Password Change');
  } catch (error) {
    console.error('❌ Password change email error:', error.message);
    return {
      success: false,
      error: error.message,
      type: 'Password Change'
    };
  }
};

// Send Account Deletion Email
exports.sendAccountDeletionEmail = async (email, name) => {
  try {
    const mailOptions = {
      from: `"ELPURBUDDY Foundation" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '👋 Your ELPURBUDDY Account Has Been Deleted',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="background: #EF4444; color: white; padding: 15px; border-radius: 8px; display: inline-block;">
              <h2 style="margin: 0; font-size: 20px;">Account Deleted</h2>
            </div>
          </div>
          
          <p>Dear <strong>${name}</strong>,</p>
          
          <p>We're writing to confirm that your ELPURBUDDY Foundation account has been successfully deleted from our system.</p>
          
          <div style="background: #FEF2F2; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #EF4444;">
            <p style="margin: 0; color: #991B1B;">
              <strong>⚠️ Important Information:</strong>
            </p>
            <ul style="margin: 10px 0 0 20px; color: #991B1B;">
              <li>All your personal data has been permanently removed</li>
              <li>Your donation history has been anonymized for our records</li>
              <li>Any active subscriptions have been cancelled</li>
              <li>You will no longer receive updates from us</li>
            </ul>
          </div>
          
          <p><strong>What happens next:</strong></p>
          <ul style="color: #6B7280;">
            <li>Your account cannot be recovered</li>
            <li>If you wish to support us again, you'll need to create a new account</li>
            <li>For tax purposes, donation receipts will remain available in your email</li>
          </ul>
          
          <div style="background: #EFF6FF; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; color: #1E40AF;">
              <strong>💝 Thank you for your past support.</strong><br>
              Your contributions have made a real difference in people's lives.
            </p>
          </div>
          
          <p>If you have any questions about your past donations or need assistance, please contact our support team.</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/contact"
               style="display: inline-block; background: #6B7280; color: white; padding: 12px 24px; 
               text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
              Contact Support
            </a>
          </div>
          
          <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 30px 0;">
          
          <p style="color: #6B7280; font-size: 12px; text-align: center;">
            This is an automated confirmation email. Please do not reply.<br>
            For any queries, contact founder@elpurbuddy.org<br><br>
            ELPURBUDDY Foundation<br>
            Making a difference, one donation at a time
          </p>
        </div>
      `,
    };

    return await sendEmail(mailOptions, 'Account Deletion');
  } catch (error) {
    console.error('❌ Account deletion email error:', error.message);
    return {
      success: false,
      error: error.message,
      type: 'Account Deletion'
    };
  }
};
module.exports = exports;
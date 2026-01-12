'use client'

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import OTPVerificationModal from './components/OTPVerificationModal'

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function BecomeVolunteer() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    gender: '',
    dob: '',
    bloodGroup: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    isBloodDonor: 'No',
    volunteerType: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);
  const [existingApplication, setExistingApplication] = useState(null);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [tempApplicationData, setTempApplicationData] = useState(null);

  // Check if user is logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
      setIsLoggedIn(true);
      const parsedUser = JSON.parse(user);
      setUserData(parsedUser);
      
      // Pre-fill user data
      setFormData(prev => ({
        ...prev,
        name: parsedUser.name,
        email: parsedUser.email,
        phone: parsedUser.phone || '',
      }));

      // Check existing volunteer application
      checkExistingApplication(token);
    }
  }, []);

  const checkExistingApplication = async (token) => {
    try {
      const response = await axios.get(`${API_URL}/volunteers/my-application`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success && response.data.data) {
        setExistingApplication(response.data.data);
      }
    } catch (error) {
      // No existing application or error
      console.log('No existing application found');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Common validations for all users
    if (!formData.gender) newErrors.gender = 'Gender is required';
    if (!formData.dob) newErrors.dob = 'Date of birth is required';
    
    // Validate age
    if (formData.dob) {
      const birthDate = new Date(formData.dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      if (age < 18) newErrors.dob = 'You must be at least 18 years old';
    }
    
    if (!formData.street) newErrors.street = 'Street address is required';
    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.volunteerType) newErrors.volunteerType = 'Volunteer type is required';
    
    // For new users (not logged in)
    if (!isLoggedIn) {
      if (!formData.name.trim()) newErrors.name = 'Name is required';
      if (!formData.email.trim()) {
        newErrors.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Please enter a valid email';
      }
      if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
      if (!formData.password) newErrors.password = 'Password is required';
      if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fill all required fields correctly');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const requestData = {
        ...formData,
        isBloodDonor: formData.isBloodDonor === 'Yes'
      };

      // Remove confirmPassword from request
      delete requestData.confirmPassword;

      const response = await axios.post(`${API_URL}/volunteers/apply`, requestData, { headers });

      if (response.data.success) {
        if (response.data.requiresVerification) {
          // Show OTP modal for new users
          setTempApplicationData(response.data.tempData);
          setShowOTPModal(true);
          toast.success('OTP sent to your email!');
        } else {
          toast.success('Volunteer application submitted successfully!');
          
          // If logged in, redirect to dashboard
          if (isLoggedIn) {
            setTimeout(() => {
              router.push('/profile');
            }, 2000);
          } else {
            // Store token and user data for new user
            if (response.data.token) {
              localStorage.setItem('token', response.data.token);
              localStorage.setItem('user', JSON.stringify(response.data.data.user));
            }
            setTimeout(() => {
              router.push('/profile');
            }, 2000);
          }
        }
      }
    } catch (error) {
      console.error('Application error:', error);
      
      if (error.response) {
        const { data } = error.response;
        
        if (data.errors && Array.isArray(data.errors)) {
          data.errors.forEach(err => toast.error(err));
        } else {
          toast.error(data.message || 'Failed to submit application');
        }
        
        // Set field errors if provided
        if (data.errors && typeof data.errors === 'object') {
          setErrors(data.errors);
        }
      } else {
        toast.error('Network error. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOTPVerify = async (email, otp) => {
    try {
      const response = await axios.post(`${API_URL}/auth/verify-registration-otp`, {
        email,
        otp
      });

      if (response.data.success) {
        // Complete volunteer application after OTP verification
        const completeResponse = await axios.post(`${API_URL}/volunteers/complete-application`, {
          email,
          tempData: tempApplicationData
        });

        if (completeResponse.data.success) {
          // Store token and user data
          localStorage.setItem('token', completeResponse.data.token);
          localStorage.setItem('user', JSON.stringify(completeResponse.data.data.user));
          
          setShowOTPModal(false);
          toast.success('Account verified and volunteer application submitted!');
          
          setTimeout(() => {
            router.push('/profile');
          }, 2000);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'OTP verification failed');
    }
  };

  const handleResendOTP = async () => {
    try {
      const response = await axios.post(`${API_URL}/auth/resend-otp`, {
        email: formData.email,
        type: 'register'
      });
      
      if (response.data.success) {
        toast.success('New OTP sent to your email!');
      }
    } catch (error) {
      toast.error('Failed to resend OTP');
    }
  };

  if (existingApplication) {
    return (
      <div className="bg-[#fdf8f2] min-h-screen py-10 px-4 mt-10 pb-20 md:pb-10">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">
            Volunteer Application Status
          </h1>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
            <div className="text-center">
              <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium mb-6 ${
                existingApplication.status === 'approved' ? 'bg-green-100 text-green-800' :
                existingApplication.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                existingApplication.status === 'rejected' ? 'bg-red-100 text-red-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                Status: {existingApplication.status.toUpperCase()}
              </div>
              
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {existingApplication.status === 'approved' ? 'Welcome to the Volunteer Team!' :
                 existingApplication.status === 'pending' ? 'Application Under Review' :
                 existingApplication.status === 'rejected' ? 'Application Not Approved' :
                 'Application Cancelled'}
              </h2>
              
              <p className="text-gray-600 mb-6">
                {existingApplication.status === 'approved' ? 
                  'Your volunteer application has been approved. You now have access to volunteer features.' :
                 existingApplication.status === 'pending' ? 
                  'Your application is being reviewed by our team. We will notify you once a decision is made.' :
                 existingApplication.status === 'rejected' ? 
                  `Your application was not approved. ${existingApplication.rejectionReason || ''}` :
                  'Your application has been cancelled.'}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left mb-8">
                <div>
                  <h3 className="font-medium text-gray-700 mb-2">Application Details</h3>
                  <p className="text-sm text-gray-600">Type: {existingApplication.volunteerType}</p>
                  <p className="text-sm text-gray-600">Applied on: {new Date(existingApplication.createdAt).toLocaleDateString()}</p>
                  {existingApplication.approvedAt && (
                    <p className="text-sm text-gray-600">Approved on: {new Date(existingApplication.approvedAt).toLocaleDateString()}</p>
                  )}
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-700 mb-2">Contact Info</h3>
                  <p className="text-sm text-gray-600">{existingApplication.user?.name}</p>
                  <p className="text-sm text-gray-600">{existingApplication.user?.email}</p>
                  <p className="text-sm text-gray-600">{existingApplication.user?.phone}</p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => router.push('/profile')}
                  className="bg-[#0b74d1] hover:bg-[#095fa8] text-white font-semibold px-6 py-3 rounded-lg transition"
                >
                  Go to Dashboard
                </button>
                
                {existingApplication.status === 'pending' && (
                  <button
                    onClick={() => router.push('/contact')}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold px-6 py-3 rounded-lg transition"
                  >
                    Contact Support
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#fdf8f2] min-h-screen py-10 px-4 mt-10 pb-24 md:pb-10">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          Become a Volunteer
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Home <span className="mx-1">›</span> Become a Volunteer
        </p>
      </div>

      {/* Login Status */}
      {isLoggedIn && (
        <div className="max-w-7xl mx-auto mb-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800">
              <span className="font-semibold">Logged in as:</span> {userData?.name} ({userData?.email})
            </p>
            <p className="text-sm text-blue-600 mt-1">
              You can apply as a volunteer using your existing account.
            </p>
          </div>
        </div>
      )}

      {/* Form Card */}
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8 mb-8">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Name (only for new users) */}
          {!isLoggedIn && (
            <Input 
              label="Your Name *" 
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter Your Name"
              error={errors.name}
              disabled={loading}
            />
          )}

          {/* Phone */}
          <Input 
            label="Phone *" 
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            placeholder="+91 - WhatsApp Number"
            error={errors.phone}
            disabled={loading}
          />

          {/* Email (only for new users) */}
          {!isLoggedIn && (
            <Input 
              label="Email address *" 
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter Gmail address"
              error={errors.email}
              disabled={loading}
            />
          )}

          {/* Gender */}
          <Select 
            label="Gender *" 
            name="gender"
            value={formData.gender}
            onChange={handleInputChange}
            options={['Select your gender', 'Male', 'Female', 'Other']}
            error={errors.gender}
            disabled={loading}
          />

          {/* DOB */}
          <Input 
            label="Date of Birth *" 
            name="dob"
            type="date"
            value={formData.dob}
            onChange={handleInputChange}
            placeholder="mm/dd/yyyy"
            error={errors.dob}
            disabled={loading}
          />

          {/* Blood Group */}
          <Select 
            label="Blood Group" 
            name="bloodGroup"
            value={formData.bloodGroup}
            onChange={handleInputChange}
            options={['Select your blood group', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']}
            disabled={loading}
          />

          {/* Street Address */}
          <Input 
            label="Street address *" 
            name="street"
            value={formData.street}
            onChange={handleInputChange}
            placeholder="House number and street name"
            error={errors.street}
            disabled={loading}
          />

          {/* City */}
          <Input 
            label="Town / City *" 
            name="city"
            value={formData.city}
            onChange={handleInputChange}
            placeholder="town/city"
            error={errors.city}
            disabled={loading}
          />

          {/* State */}
          <Input 
            label="State" 
            name="state"
            value={formData.state}
            onChange={handleInputChange}
            placeholder="State"
            disabled={loading}
          />

          {/* Pincode */}
          <Input 
            label="Pincode" 
            name="pincode"
            value={formData.pincode}
            onChange={handleInputChange}
            placeholder="Pincode"
            disabled={loading}
          />

          {/* Active Blood Donor */}
          <Select
            label="Would you like to be an active blood donor?"
            name="isBloodDonor"
            value={formData.isBloodDonor}
            onChange={handleInputChange}
            options={['Select', 'Yes', 'No']}
            disabled={loading}
          />

          {/* Password (only for new users) */}
          {!isLoggedIn && (
            <>
              <Input 
                label="Password *" 
                name="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Password"
                error={errors.password}
                disabled={loading}
              />

              <Input 
                label="Confirm Password *" 
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                placeholder="Confirm Password"
                error={errors.confirmPassword}
                disabled={loading}
              />
            </>
          )}

          {/* Volunteer Type */}
          <Select
            label="Volunteer Type *"
            name="volunteerType"
            value={formData.volunteerType}
            onChange={handleInputChange}
            options={['Select Volunteer Type', 'Medical', 'Field Work', 'Fund Raising', 'Administration']}
            error={errors.volunteerType}
            disabled={loading}
          />
        </form>

        {/* Button */}
        <div className="flex justify-center mt-10">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className={`bg-[#0b74d1] hover:bg-[#095fa8] text-white font-semibold px-10 py-3 rounded-lg transition w-full md:w-auto ${
              loading ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : 'JOIN NOW'}
          </button>
        </div>

        {/* Sign In Link for non-logged in users */}
        {!isLoggedIn && (
          <p className="text-center text-sm text-gray-600 mt-5">
            Already have an account?
            <button
              type="button"
              onClick={() => router.push('/')}
              className="text-[#0b74d1] cursor-pointer font-medium ml-1 hover:underline"
            >
              Sign in
            </button>
          </p>
        )}
      </div>

      {/* Spacer for mobile bottom margin */}
      <div className="h-8 md:h-0"></div>

      {/* OTP Verification Modal */}
      <OTPVerificationModal
        isOpen={showOTPModal}
        onClose={() => setShowOTPModal(false)}
        email={formData.email}
        onVerify={handleOTPVerify}
        onResend={handleResendOTP}
        title="Verify Your Email"
        description="Please enter the 6-digit OTP sent to your email to complete your volunteer application."
      />
    </div>
  );
}

/* ---------- Reusable Components ---------- */

function Input({ label, name, type = 'text', placeholder, value, onChange, error, disabled }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {error && <span className="text-red-500 text-xs ml-2">{error}</span>}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full rounded-md border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          error ? 'border-red-300' : 'border-gray-300'
        } ${disabled ? 'bg-gray-50 cursor-not-allowed' : ''}`}
      />
    </div>
  );
}

function Select({ label, name, options, value, onChange, error, disabled }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {error && <span className="text-red-500 text-xs ml-2">{error}</span>}
      </label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`w-full rounded-md border px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          error ? 'border-red-300' : 'border-gray-300'
        } ${disabled ? 'bg-gray-50 cursor-not-allowed' : ''}`}
      >
        {options.map((opt, i) => (
          <option key={i} value={opt === 'Select your gender' || opt === 'Select your blood group' || opt === 'Select Volunteer Type' || opt === 'Select' ? '' : opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
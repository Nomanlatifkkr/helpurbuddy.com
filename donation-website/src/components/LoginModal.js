'use client'
import React, { useState } from 'react';
import { 
  X, 
  User, 
  Lock, 
  Mail, 
  Phone, 
  ArrowLeft,
  Key
} from 'lucide-react';
import toast from 'react-hot-toast';
import OTPVerification from './Login/OTPVerification';
import ResetPassword from './Login/ResetPassword';

// API service (create this file separately)
import { authAPI, authUtils } from '../lib/api/api';

const LoginModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const [activeView, setActiveView] = useState('login');
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: ''
  });
  const [otpEmail, setOtpEmail] = useState('');
  const [otpType, setOtpType] = useState('');
  const [storedOTP, setStoredOTP] = useState('');

  // ============ REGISTRATION ============
  const handleRegister = async () => {
    if (!formData.name || !email || !formData.password) {
      toast.error('Please fill all required fields');
      return;
    }

    setIsLoading(true);
    try {
      const userData = {
        name: formData.name,
        email: email,
        phone: formData.phone || '',
        password: formData.password
      };

      const response = await authAPI.register(userData);
      
      if (response.success) {
        toast.success(response.message);
        setOtpEmail(email);
        setOtpType('register');
        setActiveView('otp');
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error(error.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  // ============ LOGIN ============
  const handleLogin = async () => {
    if (!email || !formData.password) {
      toast.error('Please enter email and password');
      return;
    }

    setIsLoading(true);
    try {
      const credentials = {
        email: email,
        password: formData.password
      };

      const response = await authAPI.login(credentials);
      
      if (response.success) {
        // Save token and user data
        authUtils.setAuthData(response.token, response.user);
        toast.success(response.message || 'Login successful!');
        onLoginSuccess();
        onClose();
        resetForm();
      } else if (response.requiresVerification) {
        // User exists but not verified
        toast.success('New OTP sent to your email');
        setOtpEmail(email);
        setOtpType('register');
        setActiveView('otp');
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  // ============ FORGOT PASSWORD ============
  const handleForgotPassword = async () => {
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authAPI.forgotPassword(email);
      
      if (response.success) {
        toast.success(response.message);
        setOtpEmail(email);
        setOtpType('forgot');
        setActiveView('otp');
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      toast.error(error.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  // ============ VERIFY OTP ============
  const handleOtpVerify = async (otp) => {
    setIsLoading(true);
    try {
      if (otpType === 'register') {
        // Verify registration OTP
        const otpData = { email: otpEmail, otp };
        const response = await authAPI.verifyRegistrationOTP(otpData);
        
        if (response.success) {
          authUtils.setAuthData(response.token, response.user);
          toast.success(response.message);
          onLoginSuccess();
          onClose();
          resetForm();
        } else {
          toast.error(response.message);
        }
      } else if (otpType === 'forgot') {
        // Verify password reset OTP
        const otpData = { email: otpEmail, otp };
        const response = await authAPI.verifyOTP(otpData);
        
        if (response.success) {
          toast.success('OTP verified! Set new password');
          setStoredOTP(otp); // Store OTP for password reset
          setActiveView('resetPassword');
        } else {
          toast.error(response.message);
        }
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      toast.error(error.message || 'OTP verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  // ============ RESET PASSWORD ============
  const handlePasswordReset = async (newPassword) => {
    setIsLoading(true);
    try {
      const resetData = {
        email: otpEmail,
        otp: storedOTP, // Use stored OTP
        newPassword: newPassword
      };

      const response = await authAPI.resetPassword(resetData);
      
      if (response.success) {
        toast.success(response.message);
        setActiveView('login');
        resetForm();
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error('Password reset error:', error);
      toast.error(error.message || 'Password reset failed');
    } finally {
      setIsLoading(false);
    }
  };

  // ============ RESEND OTP ============
  const handleResendOTP = async () => {
    if (!otpEmail) {
      toast.error('Email not found');
      return;
    }

    try {
      const response = await authAPI.resendOTP(otpEmail, otpType);
      
      if (response.success) {
        toast.success(response.message);
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      toast.error(error.message || 'Failed to resend OTP');
    }
  };

  // ============ RESET FORM ============
  const resetForm = () => {
    setEmail('');
    setFormData({
      name: '',
      phone: '',
      password: ''
    });
    setOtpEmail('');
    setOtpType('');
    setStoredOTP('');
  };

  if (!isOpen) return null;

  const getViewTitle = () => {
    switch (activeView) {
      case 'register': return 'Create Account';
      case 'otp': return otpType === 'register' ? 'Verify Email' : 'Verify OTP';
      case 'forgotPassword': return 'Forgot Password';
      case 'resetPassword': return 'Reset Password';
      default: return 'Login';
    }
  };

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/50 z-[200] transition-opacity duration-300"
        onClick={onClose}
      />
      
      <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
        <div 
          className="bg-white rounded-xl w-full max-w-md overflow-hidden animate-fadeIn shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="border-b border-gray-100 p-4 flex items-center bg-gradient-to-r from-orange-500 to-red-500">
            {(activeView === 'otp' || activeView === 'resetPassword' || 
              activeView === 'forgotPassword' || activeView === 'register') && (
              <button
                onClick={() => {
                  if (activeView === 'otp') {
                    setActiveView(otpType === 'forgot' ? 'forgotPassword' : 'login');
                  } else if (activeView === 'resetPassword') {
                    setActiveView('login');
                  } else {
                    setActiveView('login');
                  }
                }}
                className="p-1 hover:bg-white/20 rounded-lg transition-colors mr-2"
              >
                <ArrowLeft className="w-5 h-5 text-white" />
              </button>
            )}
            <h2 className="text-lg font-bold text-white flex-1">
              {getViewTitle()}
            </h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* OTP Verification View */}
            {activeView === 'otp' && (
              <OTPVerification
                email={otpEmail}
                phone={formData.phone}
                onVerify={handleOtpVerify}
                onBack={() => setActiveView(otpType === 'forgot' ? 'forgotPassword' : 'login')}
                onResend={handleResendOTP}
                isLoading={isLoading}
                type={otpType}
              />
            )}

            {/* Reset Password View */}
            {activeView === 'resetPassword' && (
              <ResetPassword
                email={otpEmail}
                onReset={handlePasswordReset}
                onBack={() => setActiveView('login')}
                isLoading={isLoading}
              />
            )}

            {/* Forgot Password View */}
            {activeView === 'forgotPassword' && (
              <div className="animate-fadeIn">
                <div className="text-center mb-6">
                  <Key className="w-16 h-16 text-orange-500 mx-auto mb-3" />
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    Forgot Password?
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Enter your email address and we'll send you an OTP to reset your password.
                  </p>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>

                <button
                  onClick={handleForgotPassword}
                  disabled={isLoading || !email}
                  className={`w-full py-3 rounded-lg font-bold text-white transition-all mb-4 ${
                    !isLoading && email
                      ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-md hover:shadow-lg'
                      : 'bg-gray-300 cursor-not-allowed'
                  }`}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Sending OTP...
                    </span>
                  ) : (
                    'Send OTP'
                  )}
                </button>

                <button
                  onClick={() => setActiveView('login')}
                  className="w-full text-sm text-orange-600 hover:text-orange-700"
                >
                  Back to Login
                </button>
              </div>
            )}

            {/* Login View */}
            {activeView === 'login' && (
              <div className="animate-fadeIn">
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none"
                      placeholder="Enter your password"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center mb-6">
                  <button
                    type="button"
                    onClick={() => setActiveView('forgotPassword')}
                    className="text-sm text-orange-600 hover:text-orange-700 font-medium"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  onClick={handleLogin}
                  disabled={isLoading || !email || !formData.password}
                  className={`w-full py-3 rounded-lg font-bold text-white mb-4 transition-all ${
                    !isLoading && email && formData.password
                      ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-md hover:shadow-lg'
                      : 'bg-gray-300 cursor-not-allowed'
                  }`}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Logging in...
                    </span>
                  ) : (
                    'Login'
                  )}
                </button>

                <button
                  onClick={() => setActiveView('register')}
                  className="w-full text-sm text-orange-600 hover:text-orange-700 font-medium"
                >
                  Don't have an account? Register
                </button>
              </div>
            )}

            {/* Register View */}
            {activeView === 'register' && (
              <div className="animate-fadeIn">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none"
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none"
                      placeholder="9876543210"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none"
                      placeholder="Create a password (min. 6 characters)"
                      required
                      minLength="6"
                    />
                  </div>
                </div>

                <button
                  onClick={handleRegister}
                  disabled={isLoading || !email || !formData.password || !formData.name}
                  className={`w-full py-3 rounded-lg font-bold text-white mb-4 transition-all ${
                    !isLoading && email && formData.password && formData.name
                      ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-md hover:shadow-lg'
                      : 'bg-gray-300 cursor-not-allowed'
                  }`}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </span>
                  ) : (
                    'Register'
                  )}
                </button>

                <button
                  onClick={() => setActiveView('login')}
                  className="w-full text-sm text-orange-600 hover:text-orange-700 font-medium"
                >
                  Already have an account? Login
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginModal;
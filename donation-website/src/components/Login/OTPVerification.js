'use client'
import React, { useState, useEffect, useRef } from 'react';
import { Shield, ArrowLeft, CheckCircle } from 'lucide-react';

const OTPVerification = ({ 
  email, 
  phone, 
  onVerify, 
  onBack, 
  onResend, 
  isLoading,
  type = 'register' // 'register' or 'reset'
}) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpTimer, setOtpTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, 6);
  }, []);

  useEffect(() => {
    let timer;
    if (otpTimer > 0) {
      timer = setInterval(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(timer);
  }, [otpTimer]);

  const handleOtpChange = (index, value) => {
    const numericValue = value.replace(/\D/g, '');
    if (numericValue === '' || numericValue.length > 1) return;

    const newOtp = [...otp];
    newOtp[index] = numericValue;
    setOtp(newOtp);

    if (numericValue && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newOtp.every(digit => digit !== '')) {
      setTimeout(() => onVerify(newOtp.join('')), 300);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').replace(/\D/g, '');
    if (pasteData.length === 6) {
      const pasteArray = pasteData.split('').slice(0, 6);
      setOtp(pasteArray);
      pasteArray.forEach((digit, index) => {
        if (inputRefs.current[index]) {
          inputRefs.current[index].value = digit;
        }
      });
      if (pasteArray.every(digit => digit !== '')) {
        setTimeout(() => onVerify(pasteData), 300);
      }
    }
  };

  const handleResend = () => {
    if (canResend) {
      setOtpTimer(60);
      setCanResend(false);
      onResend();
    }
  };

  return (
    <div className="animate-fadeIn">
      <div className="text-center mb-6">
        <div className="relative inline-block">
          <Shield className="w-16 h-16 text-orange-500 mx-auto mb-3" />
          <CheckCircle className="w-6 h-6 text-green-500 absolute -bottom-1 -right-1 bg-white rounded-full" />
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">
          Verify Your Email
        </h3>
        <p className="text-gray-600 text-sm mb-1">
          {type === 'reset' 
            ? 'Enter the OTP sent to your email to reset password'
            : 'Enter the OTP sent to your email to complete registration'}
        </p>
        <p className="text-gray-800 font-medium mt-2 bg-gray-50 py-2 px-4 rounded-lg inline-block">
          {email || phone}
        </p>
      </div>

      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-4 text-center">
          Enter 6-digit verification code
        </label>
        <div className="flex gap-3 justify-center mb-6" onPaste={handlePaste}>
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <input
              key={index}
              ref={el => inputRefs.current[index] = el}
              type="text"
              maxLength="1"
              className="w-14 h-14 text-center border-2 border-gray-300 rounded-xl font-bold text-2xl focus:border-orange-500 focus:ring-4 focus:ring-orange-100 outline-none transition-all"
              onChange={(e) => handleOtpChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              value={otp[index]}
              autoFocus={index === 0}
            />
          ))}
        </div>

        <div className="text-center mb-6">
          {otpTimer > 0 ? (
            <p className="text-gray-600 text-sm">
              Resend OTP in <span className="font-bold text-orange-600">{otpTimer}s</span>
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="text-orange-600 hover:text-orange-700 font-medium text-sm underline underline-offset-2"
            >
              Resend OTP
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <button
          type="button"
          onClick={() => onVerify(otp.join(''))}
          disabled={otp.some(digit => digit === '') || isLoading}
          className={`flex-1 py-3 rounded-lg font-bold text-white transition-all ${
            otp.every(digit => digit !== '') && !isLoading
              ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-md hover:shadow-lg'
              : 'bg-gray-300 cursor-not-allowed'
          }`}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Verifying...
            </span>
          ) : (
            'Verify OTP'
          )}
        </button>
      </div>
    </div>
  );
};

export default OTPVerification;
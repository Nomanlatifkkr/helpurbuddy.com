'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const OTPVerificationModal = ({ isOpen, onClose, email, onVerify, onResend, title, description }) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(60);

  useEffect(() => {
    if (!isOpen) {
      setOtp(['', '', '', '', '', '']);
      setTimer(60);
      return;
    }

    const countdown = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(countdown);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdown);
  }, [isOpen]);

  const handleOtpChange = (index, value) => {
    if (value.length > 1) {
      value = value[0];
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value !== '' && index < 5) {
      document.getElementById(`otp-input-${index + 1}`).focus();
    }

    // Auto submit if last digit entered
    if (index === 5 && value !== '') {
      const fullOtp = newOtp.join('');
      if (fullOtp.length === 6) {
        handleSubmit(fullOtp);
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      document.getElementById(`otp-input-${index - 1}`).focus();
    }
  };

  const handleSubmit = async (enteredOtp = null) => {
    const fullOtp = enteredOtp || otp.join('');
    
    if (fullOtp.length !== 6) {
      alert('Please enter 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      await onVerify(email, fullOtp);
    } catch (error) {
      console.error('OTP verification error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResendClick = async () => {
    setResendLoading(true);
    try {
      await onResend();
      setTimer(60);
    } catch (error) {
      console.error('Resend OTP error:', error);
    } finally {
      setResendLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition"
            >
              <X size={24} />
            </button>
          </div>

          <p className="text-gray-600 mb-2">{description}</p>
          <p className="text-sm text-gray-500 mb-6">
            OTP sent to: <span className="font-medium">{email}</span>
          </p>

          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Enter 6-digit OTP
            </label>
            <div className="flex gap-3 justify-center">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <input
                  key={index}
                  id={`otp-input-${index}`}
                  type="text"
                  maxLength="1"
                  value={otp[index]}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-12 text-center text-xl font-semibold border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  disabled={loading}
                />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => handleSubmit()}
              disabled={loading || otp.join('').length !== 6}
              className={`w-full bg-[#0b74d1] text-white font-semibold py-3 rounded-lg transition ${
                loading || otp.join('').length !== 6
                  ? 'opacity-70 cursor-not-allowed'
                  : 'hover:bg-[#095fa8]'
              }`}
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>

            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">
                Didn't receive OTP?{' '}
                {timer > 0 ? (
                  <span className="text-gray-500">Resend in {timer}s</span>
                ) : (
                  <button
                    onClick={handleResendClick}
                    disabled={resendLoading}
                    className="text-[#0b74d1] font-medium hover:underline"
                  >
                    {resendLoading ? 'Sending...' : 'Resend OTP'}
                  </button>
                )}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTPVerificationModal;
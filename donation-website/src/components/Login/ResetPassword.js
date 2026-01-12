'use client'
import React, { useState } from 'react';
import { Key, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';

const ResetPassword = ({ 
  email, 
  onReset, 
  onBack, 
  isLoading 
}) => {
  const [passwords, setPasswords] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState({
    new: false,
    confirm: false
  });
  const [validation, setValidation] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
    match: false
  });

  const validatePassword = (password) => {
    return {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
  };

  const handlePasswordChange = (field, value) => {
    const newPasswords = { ...passwords, [field]: value };
    setPasswords(newPasswords);

    if (field === 'newPassword') {
      setValidation(prev => ({
        ...prev,
        ...validatePassword(value),
        match: value === passwords.confirmPassword
      }));
    } else if (field === 'confirmPassword') {
      setValidation(prev => ({
        ...prev,
        match: value === passwords.newPassword
      }));
    }
  };

  const allValid = Object.values(validation).every(v => v);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (allValid && passwords.newPassword === passwords.confirmPassword) {
      onReset(passwords.newPassword);
    }
  };

  return (
    <div className="animate-fadeIn">
      <div className="text-center mb-6">
        <Key className="w-16 h-16 text-green-500 mx-auto mb-3" />
        <h3 className="text-xl font-bold text-gray-800 mb-2">
          Reset Your Password
        </h3>
        <p className="text-gray-600 text-sm">
          Create a new password for your account
        </p>
        <p className="text-sm text-gray-500 mt-2">
          Logged in as: <span className="font-medium">{email}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          {/* New Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              New Password
            </label>
            <div className="relative">
              <input
                type={showPassword.new ? "text" : "password"}
                value={passwords.newPassword}
                onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                className="w-full pl-4 pr-10 py-3 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-colors"
                placeholder="Enter new password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => ({ ...prev, new: !prev.new }))}
                className="absolute right-3 top-1/2 transform -translate-y-1/2"
              >
                {showPassword.new ? (
                  <EyeOff className="w-5 h-5 text-gray-400" />
                ) : (
                  <Eye className="w-5 h-5 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showPassword.confirm ? "text" : "password"}
                value={passwords.confirmPassword}
                onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                className="w-full pl-4 pr-10 py-3 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-colors"
                placeholder="Confirm new password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => ({ ...prev, confirm: !prev.confirm }))}
                className="absolute right-3 top-1/2 transform -translate-y-1/2"
              >
                {showPassword.confirm ? (
                  <EyeOff className="w-5 h-5 text-gray-400" />
                ) : (
                  <Eye className="w-5 h-5 text-gray-400" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Password Requirements */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-3">
            Password must contain:
          </h4>
          <div className="space-y-2">
            {[
              { key: 'length', label: 'At least 8 characters' },
              { key: 'uppercase', label: 'One uppercase letter' },
              { key: 'lowercase', label: 'One lowercase letter' },
              { key: 'number', label: 'One number' },
              { key: 'special', label: 'One special character' },
              { key: 'match', label: 'Passwords match' }
            ].map((req) => (
              <div key={req.key} className="flex items-center gap-2">
                {validation[req.key] ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <XCircle className="w-4 h-4 text-gray-300" />
                )}
                <span className={`text-sm ${validation[req.key] ? 'text-green-600 font-medium' : 'text-gray-500'}`}>
                  {req.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!allValid || isLoading}
            className={`flex-1 py-3 rounded-lg font-bold text-white transition-all ${
              allValid && !isLoading
                ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-md hover:shadow-lg'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Updating...
              </span>
            ) : (
              'Reset Password'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ResetPassword;
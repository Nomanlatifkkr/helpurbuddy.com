// app/report-bugs/page.js
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axiosClient from '../../lib/axios-client';
import { getToken, getUser } from '../../utils/auth';

export default function ReportBugs() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    title: '',
    description: '',
    deviceInfo: '',
    browser: '',
    os: '',
    url: '',
    priority: 'medium'
  });
  const [files, setFiles] = useState([]);
  
  // Get user info if logged in
  const user = getUser();
  
  // Pre-fill user data if logged in
  useState(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || ''
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if user is authenticated
    const token = getToken();
    if (!token) {
      router.push('/login?redirect=/report-bugs');
      return;
    }

    // Validate required fields
    if (!formData.name || !formData.email || !formData.title || !formData.description) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const formDataToSend = new FormData();
      
      // Append form data
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Append files
      files.forEach(file => {
        formDataToSend.append('attachments', file);
      });

      const response = await axiosClient.post('/bug', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setSuccess('Bug report submitted successfully!');
        
        // Reset form
        setFormData({
          name: user?.name || '',
          email: user?.email || '',
          phone: user?.phone || '',
          title: '',
          description: '',
          deviceInfo: '',
          browser: '',
          os: '',
          url: '',
          priority: 'medium'
        });
        setFiles([]);
        
        // Show reference number
        const refNumber = response.data.data?.referenceNumber;
        if (refNumber) {
          setSuccess(`Bug report submitted successfully! Reference Number: ${refNumber}`);
        }
      } else {
        setError(response.data.message || 'Failed to submit bug report');
      }
    } catch (err) {
      console.error('Error submitting bug report:', err);
      
      if (err.response?.status === 401) {
        // Token expired or invalid
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login?redirect=/report-bugs');
        return;
      }
      
      setError(err.response?.data?.message || 'Failed to submit bug report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#fffaf3] py-8 md:py-16 px-4 sm:px-6 lg:px-8 mt-16 md:mt-20">
      <div className="max-w-5xl mx-auto">
        {/* Page Title */}
        <div className="mb-8 md:mb-10">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Report Bugs
          </h1>
          <p className="text-gray-600 mt-2">
            Found an issue? Help us improve by reporting bugs you encounter
          </p>
          
          {/* Auth status */}
          <div className="mt-4">
            {user ? (
              <div className="inline-flex items-center px-4 py-2 bg-green-50 text-green-700 rounded-lg">
                <span className="mr-2">✓</span>
                Logged in as {user.name}
              </div>
            ) : (
              <div className="inline-flex items-center px-4 py-2 bg-red-50 text-red-700 rounded-lg">
                <span className="mr-2">⚠</span>
                Please login to submit bug reports
              </div>
            )}
          </div>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
            {success}
          </div>
        )}

        {/* Form Card */}
        <div className="bg-white border border-blue-100 rounded-2xl shadow-lg p-6 md:p-8 lg:p-10">
          <div className="text-center mb-8 md:mb-10">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">
              Report Bugs
            </h2>
            <p className="text-gray-500 mt-2 text-sm md:text-base">
              Fill out the form below to report a bug
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
            {/* Row 1 - Responsive Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  required
                  disabled={!!user}
                  className={`w-full bg-white border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 ${user ? 'bg-gray-50' : ''}`}
                />
                {user && (
                  <p className="text-xs text-gray-500 mt-1">Prefilled from your profile</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  disabled={!!user}
                  className={`w-full bg-white border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 ${user ? 'bg-gray-50' : ''}`}
                />
                {user && (
                  <p className="text-xs text-gray-500 mt-1">Prefilled from your profile</p>
                )}
              </div>
            </div>

            {/* Row 2 - Responsive Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bug Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Brief description of the bug"
                  required
                  className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                />
              </div>
            </div>

            {/* Technical Details Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Device Information
                </label>
                <input
                  type="text"
                  name="deviceInfo"
                  value={formData.deviceInfo}
                  onChange={handleChange}
                  placeholder="e.g., iPhone 12, Windows PC"
                  className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Browser
                </label>
                <input
                  type="text"
                  name="browser"
                  value={formData.browser}
                  onChange={handleChange}
                  placeholder="e.g., Chrome 120, Safari"
                  className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Operating System
                </label>
                <input
                  type="text"
                  name="os"
                  value={formData.os}
                  onChange={handleChange}
                  placeholder="e.g., iOS 16, Windows 11"
                  className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                />
              </div>
            </div>

            {/* URL Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                URL where bug occurred
              </label>
              <input
                type="url"
                name="url"
                value={formData.url}
                onChange={handleChange}
                placeholder="https://example.com/page"
                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              />
            </div>

            {/* Priority Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Attachments (Optional)
              </label>
              <div className="relative">
                <input
                  type="file"
                  onChange={handleFileChange}
                  multiple
                  accept="image/*,.pdf,.doc,.docx,.txt,video/*"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
                  Browse
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                You can attach screenshots or files (Max: 5MB per file, max 5 files)
              </p>
              {files.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm text-gray-600">Selected files:</p>
                  <ul className="mt-1 space-y-1">
                    {files.map((file, index) => (
                      <li key={index} className="text-xs text-gray-500">
                        • {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bug Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                placeholder="Please describe the bug in detail. Include steps to reproduce, expected behavior, and actual behavior..."
                required
                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 resize-y min-h-[120px]"
              ></textarea>
              <p className="text-xs text-gray-500 mt-2">
                Please provide as much detail as possible
              </p>
            </div>

            {/* Submit Button */}
            <div className="text-center pt-2 md:pt-4">
              <button
                type="submit"
                disabled={loading || !user}
                className={`${!user ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'} text-white font-semibold px-8 md:px-12 py-3 md:py-4 rounded-lg transition duration-300 transform hover:-translate-y-0.5 shadow-md hover:shadow-lg w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Submitting...
                  </span>
                ) : (
                  'SUBMIT REPORT'
                )}
              </button>
              
              {!user && (
                <p className="text-sm text-red-600 mt-3">
                  Please login to submit bug reports
                </p>
              )}
              
              <p className="text-xs text-gray-500 mt-4">
                We'll review your report and get back to you within 48 hours
              </p>
            </div>
          </form>
        </div>

        {/* Additional Info */}
        <div className="mt-8 md:mt-12 p-6 bg-blue-50 rounded-xl border border-blue-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            What to include in your bug report?
          </h3>
          <ul className="text-gray-600 space-y-2 text-sm md:text-base">
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              Clear steps to reproduce the issue
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              Expected vs actual behavior
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              Device, browser, and operating system information
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              Screenshots or screen recordings if possible
            </li>
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              URL where the bug occurred
            </li>
          </ul>
          
          <div className="mt-6 pt-4 border-t border-blue-200">
            <h4 className="text-md font-semibold text-gray-900 mb-2">
              Need to check status of a previous report?
            </h4>
            <p className="text-gray-600 text-sm">
              You can check the status of your bug reports in your account dashboard or contact support.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
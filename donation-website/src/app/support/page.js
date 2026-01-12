// app/support/page.jsx
'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";

export default function SupportPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [formData, setFormData] = useState({
    queue: "Donor Support",
    summary: "",
    description: "",
  });
  const [attachments, setAttachments] = useState([]);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const authStatus = !!token;
      setIsAuthenticated(authStatus);
      
      if (!authStatus) {
        toast.error("Please login to submit a ticket");
      }
    };
    
    checkAuth();
    
    // Listen for auth changes
    const handleStorageChange = () => {
      checkAuth();
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Auth utilities
  const authUtils = {
    getToken: () => {
      if (typeof window !== 'undefined') {
        return localStorage.getItem('token');
      }
      return null;
    },
    
    getUser: () => {
      if (typeof window !== 'undefined') {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
      }
      return null;
    },
    
    logout: () => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
      }
    }
  };

  // Create a simple API client
  const createAPIClient = () => {
    const token = authUtils.getToken();
    
    return axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      }
    });
  };

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle file changes
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Validate file types
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'image/gif'];
    const invalidFiles = files.filter(file => !validTypes.includes(file.type));
    
    if (invalidFiles.length > 0) {
      toast.error("Only image files (JPEG, PNG, GIF, WebP) are allowed");
      return;
    }
    
    // Validate file sizes
    const maxSize = 5 * 1024 * 1024; // 5MB
    const oversizedFiles = files.filter(file => file.size > maxSize);
    
    if (oversizedFiles.length > 0) {
      toast.error("File size too large. Maximum size is 5MB per file");
      return;
    }
    
    // Validate total files
    if (attachments.length + files.length > 5) {
      toast.error("Maximum 5 files allowed");
      return;
    }
    
    setAttachments(prev => [...prev, ...files]);
  };

  // Remove attachment
  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Create ticket API call - DIRECT AXIOS CALL
  const createTicketAPI = async (ticketData) => {
    try {
      const formData = new FormData();
      
      // Append text fields
      formData.append('queue', ticketData.queue);
      formData.append('summary', ticketData.summary);
      formData.append('description', ticketData.description);
      
      // Append files if any
      if (ticketData.attachments && ticketData.attachments.length > 0) {
        ticketData.attachments.forEach((file) => {
          formData.append('attachments', file);
        });
      }
      
      console.log('📤 Creating FormData with:', {
        queue: ticketData.queue,
        summary: ticketData.summary,
        description: ticketData.description,
        attachmentsCount: ticketData.attachments?.length || 0
      });
      
      // Get token
      const token = authUtils.getToken();
      
      // Make direct axios call
      const response = await axios.post(`${API_URL}/Ticket`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(token && { 'Authorization': `Bearer ${token}` })
        }
      });
      
      console.log('📥 Raw response:', response);
      
      // Return the data
      return response.data;
      
    } catch (error) {
      console.error('❌ API error:', error);
      
      // Create a proper error object
      const errorObj = {
        message: error.response?.data?.message || error.message || 'Ticket submission failed',
        status: error.response?.status || 0,
        data: error.response?.data || null
      };
      
      console.error('❌ Error object:', errorObj);
      throw errorObj;
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check authentication
    if (!isAuthenticated) {
      toast.error("Please login to submit a ticket");
      return;
    }
    
    // Validation
    if (!formData.summary.trim()) {
      toast.error("Please enter a summary");
      return;
    }
    
    if (!formData.description.trim()) {
      toast.error("Please enter a description");
      return;
    }
    
    // Check summary length
    if (formData.summary.trim().length < 5) {
      toast.error("Summary must be at least 5 characters");
      return;
    }
    
    // Check description length
    if (formData.description.trim().length < 10) {
      toast.error("Description must be at least 10 characters");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      console.log('🚀 Starting ticket submission...');
      console.log('🔐 User authenticated:', isAuthenticated);
      console.log('👤 User:', authUtils.getUser());
      
      // Prepare ticket data
      const ticketData = {
        queue: formData.queue,
        summary: formData.summary.trim(),
        description: formData.description.trim(),
        attachments: attachments,
      };
      
      console.log('📤 Sending ticket data:', ticketData);
      
      // Call API directly
      const response = await createTicketAPI(ticketData);
      
      console.log('✅ API Response:', response);
      
      // Check if response has success property
      if (response && response.success === true) {
        toast.success("🎉 Ticket submitted successfully!");
        
        // Show reference number
        if (response.data && response.data.referenceNumber) {
          toast.success(`📝 Ticket Reference: ${response.data.referenceNumber}`, {
            duration: 5000,
          });
        }
        
        // Reset form
        setFormData({
          queue: "Donor Support",
          summary: "",
          description: "",
        });
        setAttachments([]);
       
        
      } else {
        // Handle unexpected response format
        console.warn('⚠️ Unexpected response format:', response);
        toast.error(response?.message || "Received unexpected response from server");
      }
      
    } catch (error) {
      console.error('❌ Ticket submission error:', error);
      
      // Enhanced error handling
      if (error.status === 401) {
        toast.error("🔐 Session expired. Please login again.");
        authUtils.logout();
        setTimeout(() => {
          router.push('/');
        }, 2000);
      } else if (error.status === 400) {
        if (error.data?.message) {
          toast.error(`⚠️ ${error.data.message}`);
        } else {
          toast.error("⚠️ Invalid data. Please check your inputs.");
        }
      } else if (error.status === 413) {
        toast.error("📁 File too large. Maximum 5MB per file.");
      } else if (error.status === 500) {
        toast.error("⚡ Server error. Please try again later.");
      } else if (error.message?.includes('Network') || error.message?.includes('network')) {
        toast.error("🌐 Network error. Please check your connection.");
      } else if (error.status === 0) {
        toast.error("🔌 Cannot connect to server. Please check if backend is running.");
      } else {
        toast.error(`❌ ${error.message || "Failed to submit ticket"}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4d6d6] flex items-start justify-center px-4 py-16 md:py-20">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            🎫 Raise a Support Ticket
          </h1>
          <button
            onClick={() => router.push('/tickets')}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            View My Tickets →
          </button>
        </div>

        {!isAuthenticated && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start">
              <span className="text-yellow-600 mr-2">🔒</span>
              <div>
                <p className="text-yellow-800 font-medium">Authentication Required</p>
                <p className="text-yellow-700 text-sm mt-1">
                  You need to be logged in to submit a ticket.
                </p>
                <button
                  onClick={() => router.push('/')}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium mt-2"
                >
                  Go to Login Page
                </button>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Queue Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <span className="text-red-500">*</span> Support Queue
            </label>
            <select
              name="queue"
              value={formData.queue}
              onChange={handleChange}
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              disabled={!isAuthenticated || isSubmitting}
              required
            >
              <option value="Donor Support">💝 Donor Support</option>
              <option value="Technical Support">🔧 Technical Support</option>
              <option value="General Inquiry">❓ General Inquiry</option>
              <option value="Billing Issue">💰 Billing Issue</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">Select the category that best fits your issue</p>
          </div>

          {/* Summary */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <span className="text-red-500">*</span> Summary
            </label>
            <input
              type="text"
              name="summary"
              value={formData.summary}
              onChange={handleChange}
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-gray-700 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-colors"
              placeholder="Brief summary of your issue (min. 5 characters)"
              required
              minLength="5"
              disabled={!isAuthenticated || isSubmitting}
            />
            <div className="flex justify-between mt-1">
              <p className="text-xs text-gray-500">Brief description of your problem</p>
              <p className={`text-xs ${formData.summary.length < 5 ? 'text-red-500' : 'text-green-500'}`}>
                {formData.summary.length}/5 characters
              </p>
            </div>
          </div>

          {/* Attachments */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Attachments (Optional)
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
              <input
                type="file"
                name="attachments"
                onChange={handleFileChange}
                accept="image/*"
                multiple
                className="hidden"
                id="file-upload"
                disabled={!isAuthenticated || isSubmitting || attachments.length >= 5}
              />
              <label
                htmlFor="file-upload"
                className={`cursor-pointer flex flex-col items-center justify-center p-4 ${(!isAuthenticated || isSubmitting || attachments.length >= 5) ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                  <span className="text-blue-600 text-xl">📎</span>
                </div>
                <p className="text-sm text-gray-600 font-medium">
                  {attachments.length >= 5 
                    ? 'Maximum 5 files reached' 
                    : 'Click to upload images'}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Drag & drop or click to browse
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Max 5 files, 5MB each (JPEG, PNG, GIF, WebP)
                </p>
              </label>
            </div>
            
            {/* Display selected files */}
            {attachments.length > 0 && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-gray-700">
                    Selected files ({attachments.length}/5):
                  </p>
                  <button
                    type="button"
                    onClick={() => setAttachments([])}
                    className="text-xs text-red-600 hover:text-red-800 font-medium"
                    disabled={isSubmitting}
                  >
                    Clear all
                  </button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {attachments.map((file, index) => (
                    <div 
                      key={index} 
                      className="flex items-center justify-between p-3 bg-white rounded border hover:bg-gray-50"
                    >
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center flex-shrink-0">
                          <span className="text-blue-600 text-sm">
                            {file.type.includes('image') ? '🖼️' : '📄'}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-700 truncate">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(file.size / 1024 / 1024).toFixed(2)} MB • {file.type.split('/')[1].toUpperCase()}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAttachment(index)}
                        className="text-red-500 hover:text-red-700 p-1 ml-2"
                        disabled={isSubmitting}
                      >
                        <span className="text-lg">×</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <span className="text-red-500">*</span> Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="6"
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-gray-700 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-colors resize-y"
              placeholder="Please provide detailed information about your issue... (min. 10 characters)"
              required
              minLength="10"
              disabled={!isAuthenticated || isSubmitting}
            />
            <div className="flex justify-between mt-1">
              <p className="text-xs text-gray-500">Be as detailed as possible for faster resolution</p>
              <p className={`text-xs ${formData.description.length < 10 ? 'text-red-500' : 'text-green-500'}`}>
                {formData.description.length}/10 characters
              </p>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={!isAuthenticated || isSubmitting}
              className={`w-full py-4 rounded-lg font-bold text-white transition-all duration-300 flex items-center justify-center space-x-2 ${
                !isAuthenticated || isSubmitting
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Submitting Ticket...</span>
                </>
              ) : !isAuthenticated ? (
                <>
                  <span>🔒 Login Required</span>
                </>
              ) : (
                <>
                  <span>Submit Ticket</span>
                  <span className="text-lg">→</span>
                </>
              )}
            </button>
            
            {isAuthenticated && (
              <p className="text-xs text-center text-gray-500 mt-3">
                Your ticket will be assigned a reference number and reviewed by our support team.
                <br />
                You'll receive email notifications about updates.
              </p>
            )}
          </div>
        </form>

        {/* Quick Tips */}
        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-100">
          <h3 className="font-medium text-blue-800 mb-2 flex items-center">
            <span className="mr-2">💡</span> Tips for Faster Support
          </h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Be specific and include error messages if any</li>
            <li>• Mention steps to reproduce the issue</li>
            <li>• Attach screenshots if relevant</li>
            <li>• Include relevant URLs or account information</li>
            <li>• Check our FAQ before submitting common issues</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
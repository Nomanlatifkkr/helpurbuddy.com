// app/bugs/page.jsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { bugAPI, authUtils } from '../../lib/api/api';
import toast from 'react-hot-toast';

export default function ReportBugs() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });
  const [files, setFiles] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  // Check authentication
  useEffect(() => {
    const checkAuth = () => {
      const authStatus = authUtils.isAuthenticated();
      setIsAuthenticated(authStatus);
      
      if (authStatus) {
        setUser(authUtils.getUser());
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    
    // Validate file types (images only)
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'image/gif'];
    const invalidFiles = selectedFiles.filter(file => !validTypes.includes(file.type));
    
    if (invalidFiles.length > 0) {
      toast.error("Only image files (JPEG, PNG, GIF, WebP) are allowed");
      return;
    }
    
    // Validate file sizes
    const maxSize = 5 * 1024 * 1024; // 5MB
    const oversizedFiles = selectedFiles.filter(file => file.size > maxSize);
    
    if (oversizedFiles.length > 0) {
      toast.error("File size too large. Maximum size is 5MB per file");
      return;
    }
    
    // Validate total files
    if (files.length + selectedFiles.length > 5) {
      toast.error("Maximum 5 files allowed");
      return;
    }
    
    setFiles(prev => [...prev, ...selectedFiles]);
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error('Please login to submit bug reports');
      return;
    }

    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Check title length
    if (formData.title.trim().length < 5) {
      toast.error('Bug title must be at least 5 characters');
      return;
    }
    
    // Check description length
    if (formData.description.trim().length < 10) {
      toast.error('Bug description must be at least 10 characters');
      return;
    }

    setLoading(true);

    try {
      console.log('🐛 Submitting bug report...');
      
      // Call the bugAPI
      const response = await bugAPI.reportBug(formData, files);
      
      console.log('✅ Bug report response:', response);
      
      if (response && response.success === true) {
        toast.success(`🐛 Bug submitted successfully! Reference: ${response.data?.referenceNumber || 'N/A'}`);
        
        // Reset form
        setFormData({ 
          title: '', 
          description: '' 
        });
        setFiles([]);
        
        
      } else {
        toast.error(response?.message || 'Failed to submit bug report');
      }
    } catch (error) {
      console.error('❌ Bug submission error:', error);
      
      // Handle specific errors
      if (error.status === 401) {
        toast.error("🔐 Session expired. Please login again.");
        authUtils.logout();
        setTimeout(() => {
          router.push('/');
        }, 2000);
      } else if (error.status === 400) {
        toast.error(`⚠️ ${error.data?.message || 'Invalid data. Please check your inputs.'}`);
      } else if (error.status === 413) {
        toast.error("📁 File too large. Maximum 5MB per file.");
      } else if (error.status === 500) {
        toast.error("⚡ Server error. Please try again later.");
      } else if (error.message?.includes('Network')) {
        toast.error("🌐 Network error. Please check your connection.");
      } else {
        toast.error(`❌ ${error.message || 'Failed to submit bug report'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-[#fffaf3] py-8 px-4 mt-15">
        <div className="max-w-2xl mx-auto">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
            <div className="text-4xl mb-4">🔒</div>
            <h2 className="text-2xl font-bold text-yellow-800 mb-2">Authentication Required</h2>
            <p className="text-yellow-700 mb-4">
              You need to be logged in to report bugs.
            </p>
            <button
              onClick={() => router.push('/')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition"
            >
              Go to Login Page
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffaf3] py-8 px-4 mt-15">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🐛 Report Bug
          </h1>
          <div className="flex items-center gap-2 text-gray-600">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>Logged in as <span className="font-semibold">{user?.name || user?.email}</span></span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Bug Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bug Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Brief description of the bug (min. 5 characters)"
                required
                minLength="5"
                disabled={loading}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              />
              <div className="flex justify-between mt-1">
                <p className="text-xs text-gray-500">Brief title describing the issue</p>
                <p className={`text-xs ${formData.title.length < 5 ? 'text-red-500' : 'text-green-500'}`}>
                  {formData.title.length}/5
                </p>
              </div>
            </div>

            {/* Bug Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bug Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="6"
                placeholder="Describe the bug in detail... (min. 10 characters)"
                required
                minLength="10"
                disabled={loading}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y disabled:opacity-50"
              ></textarea>
              <div className="flex justify-between mt-1">
                <p className="text-xs text-gray-500">Detailed description with steps to reproduce</p>
                <p className={`text-xs ${formData.description.length < 10 ? 'text-red-500' : 'text-green-500'}`}>
                  {formData.description.length}/10
                </p>
              </div>
            </div>

            {/* File Upload - Images Only */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Screenshots (Optional)
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                <input
                  type="file"
                  onChange={handleFileChange}
                  multiple
                  accept="image/*"
                  className="hidden"
                  id="bug-file-upload"
                  disabled={loading || files.length >= 5}
                />
                <label
                  htmlFor="bug-file-upload"
                  className={`cursor-pointer flex flex-col items-center justify-center p-4 ${(loading || files.length >= 5) ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                    <span className="text-blue-600 text-xl">📸</span>
                  </div>
                  <p className="text-sm text-gray-600 font-medium">
                    {files.length >= 5 
                      ? 'Maximum 5 files reached' 
                      : 'Click to upload screenshots'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Max 5 files, 5MB each (JPEG, PNG, GIF, WebP)
                  </p>
                </label>
              </div>
              
              {/* Display selected files */}
              {files.length > 0 && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-700">
                      Selected files ({files.length}/5):
                    </p>
                    <button
                      type="button"
                      onClick={() => setFiles([])}
                      className="text-xs text-red-600 hover:text-red-800 font-medium"
                      disabled={loading}
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {files.map((file, index) => (
                      <div 
                        key={index} 
                        className="flex items-center justify-between p-3 bg-white rounded border hover:bg-gray-50"
                      >
                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                          <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-600 text-sm">🖼️</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-700 truncate">
                              {file.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(index)}
                          className="text-red-500 hover:text-red-700 p-1 ml-2"
                          disabled={loading}
                        >
                          <span className="text-lg">×</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-bold py-4 rounded-xl transition-all duration-300 text-base shadow-lg shadow-red-50 uppercase tracking-widest flex items-center justify-center gap-2 ${
                  loading ? 'opacity-70 cursor-not-allowed' : 'hover:scale-[1.02] active:scale-[0.98]'
                }`}
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Submitting Bug Report...</span>
                  </>
                ) : (
                  <>
                    <span>🐛 Submit Bug Report</span>
                    <span>→</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Additional Info */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-blue-600">💡</span>
            What to include for better bug reports?
          </h3>
          <ul className="text-gray-600 space-y-3">
            <li className="flex items-start gap-2">
              <span className="text-green-600 font-bold">•</span>
              <span><strong>Clear steps</strong> to reproduce the issue</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 font-bold">•</span>
              <span><strong>Expected vs actual</strong> behavior</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 font-bold">•</span>
              <span><strong>Screenshots or screen recordings</strong> if possible</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 font-bold">•</span>
              <span><strong>Browser/device information</strong> if relevant</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 font-bold">•</span>
              <span><strong>Any error messages</strong> displayed</span>
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}
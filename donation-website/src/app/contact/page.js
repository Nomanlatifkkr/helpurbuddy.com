// app/contact/page.jsx
'use client';

import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const ContactHero = () => (
  <section className="relative px-6 py-10 md:py-16 md:px-20 max-w-7xl mx-auto w-full overflow-hidden">
    <div className="relative z-10">
      <h1 className="text-3xl md:text-4xl font-extrabold text-[#1a1a1a] leading-tight mb-3 max-w-xl mt-10">
        Need Assistance? Reach Out to Our Support Team
      </h1>
    </div>
    
    <div className="absolute top-1/2 right-[-2%] -translate-y-1/2 select-none pointer-events-none hidden lg:block">
      <span className="text-[120px] font-black leading-none opacity-[0.04]" style={{ WebkitTextStroke: '1px #1a1a1a', color: 'transparent' }}>
        Contact Us
      </span>
    </div>
  </section>
);

// WhatsApp floating button component
const FloatingWhatsAppButton = () => {
  const handleWhatsAppClick = () => {
    const phoneNumber = "917047247316";
    const message = "Hello, I need assistance from ELPURBUDDY Foundation.";
    const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappURL, '_blank');
  };

  return (
    <button 
      onClick={handleWhatsAppClick}
      className="fixed bottom-6 right-6 md:bottom-10 md:right-10 w-14 h-14 md:w-16 md:h-16 bg-[#25d366] text-white rounded-full flex items-center justify-center shadow-lg shadow-green-200 hover:scale-110 transition-all z-50 animate-bounce"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle size={28} fill="white" />
    </button>
  );
};

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    message: ''
  });
  
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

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

  const handleConsentChange = (e) => {
    setConsent(e.target.checked);
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Required field validation
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.message.trim()) newErrors.message = 'Message is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Simple API client for contact form
  const submitContactForm = async (data) => {
    try {
      const response = await axios.post(`${API_URL}/contact`, data);
      return response.data;
    } catch (error) {
      const errorObj = {
        message: error.response?.data?.message || error.message || 'Submission failed',
        status: error.response?.status || 0,
        data: error.response?.data || null
      };
      
      throw errorObj;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fill all required fields correctly');
      return;
    }

    setLoading(true);
    
    try {
      // Prepare submission data
      const submissionData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        message: formData.message,
        consent: consent,
        recaptchaToken: 'dummy-recaptcha-token'
      };

      // Make API call
      const response = await submitContactForm(submissionData);
      
      // Check if response has success property
      if (response && response.success === true) {
        toast.success('✅ Your message has been sent successfully! We will get back to you soon.');
        
        // Reset form
        setFormData({
          name: '',
          email: '',
          phone: '',
          address: '',
          message: ''
        });
        
        setConsent(false);
        setErrors({});
      } else {
        toast.error(response?.message || '❌ Failed to send message. Please try again.');
      }
    } catch (error) {
      // Handle specific error cases
      if (error.status === 400) {
        toast.error(`⚠️ ${error.data?.message || 'Please check your input and try again.'}`);
      } else if (error.status === 429) {
        toast.error('⏰ Too many submission attempts. Please try again later.');
      } else if (error.status === 500) {
        toast.error('⚡ Server error. Please try again later.');
      } else if (error.message?.includes('Network')) {
        toast.error('🌐 Network error. Please check your connection.');
      } else {
        toast.error(`❌ ${error.message || 'Failed to send message. Please try again.'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col antialiased bg-[#fdfbf6]">
      <main className="flex-grow">
        <ContactHero />
        
        <section className="px-6 pb-12 md:pb-20 md:px-20 max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
            
            {/* Left Column: Info & Map */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <h2 className="text-3xl font-bold text-[#1a1a1a] mb-6">Our Contacts</h2>
                
                <div className="inline-flex items-center gap-2 bg-black text-white px-4 py-2 rounded-full mb-6">
                  <div className="w-5 h-3.5 bg-white relative overflow-hidden flex flex-col rounded-[1px]">
                    <div className="h-1/3 bg-[#ff9933]"></div>
                    <div className="h-1/3 bg-white flex items-center justify-center">
                      <div className="w-0.5 h-0.5 rounded-full bg-blue-900"></div>
                    </div>
                    <div className="h-1/3 bg-[#128807]"></div>
                  </div>
                  <span className="font-bold text-xs tracking-wide">India</span>
                </div>

                <div className="space-y-6">
                  <p className="text-lg font-medium text-gray-700 leading-relaxed max-w-sm">
                    Main Gate, Durgapur, West Bengal, 713203, India
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xl font-bold text-[#1a1a1a] mb-1.5">Call Us</h4>
                      <a href="tel:+917047247316" className="text-base font-bold text-gray-500 hover:text-[#007bff] transition-colors">
                        +91 70472 47316
                      </a>
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-[#1a1a1a] mb-1.5">Email Us</h4>
                      <a href="mailto:helpurbuddy@gmail.com" className="text-base font-bold text-gray-500 hover:text-[#007bff] transition-colors">
                        helpurbuddy@gmail.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Location Section */}
              <div className="pt-4">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-5 h-5">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full text-black">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-[#1a1a1a]">Our Location</h3>
                </div>
                
                <div className="rounded-xl overflow-hidden border border-gray-100 shadow-sm w-full h-[240px] bg-gray-50">
                  <iframe 
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d29187.26819852653!2d87.30188233696553!3d23.55450434683942!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39f77014a7be41d3%3A0x58c5804e0765952b!2sDurgapur%2C%20West%20Bengal%20713203!5e0!3m2!1sen!2sin!4v1703901234567!5m2!1sen!2sin" 
                    width="100%" 
                    height="100%" 
                    style={{ border: 0 }} 
                    allowFullScreen="" 
                    loading="lazy" 
                    referrerPolicy="no-referrer-when-downgrade"
                    title="ELPURBUDDY Foundation Location"
                  ></iframe>
                </div>
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-7">
              <div className="bg-white rounded-2xl p-6 md:p-10 shadow-[0_15px_40px_rgba(0,0,0,0.03)] border border-gray-50">
                <h2 className="text-2xl font-bold text-center text-[#1a1a1a] mb-8">Quick Contact Form</h2>
                
                <form onSubmit={handleSubmit} className="space-y-4 b-20">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-tight">
                      Name *
                      {errors.name && <span className="text-red-500 ml-2 normal-case">{errors.name}</span>}
                    </label>
                    <input 
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Your Name" 
                      className={`w-full px-4 py-3 rounded-lg border transition-all text-sm ${
                        errors.name 
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
                          : 'border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#007bff]/10 focus:border-[#007bff]'
                      }`}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Email */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-600 uppercase tracking-tight">
                        Email *
                        {errors.email && <span className="text-red-500 ml-2 normal-case">{errors.email}</span>}
                      </label>
                      <input 
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="Your Email" 
                        className={`w-full px-4 py-3 rounded-lg border transition-all text-sm ${
                          errors.email 
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
                            : 'border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#007bff]/10 focus:border-[#007bff]'
                        }`}
                      />
                    </div>

                    {/* Phone */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-600 uppercase tracking-tight">
                        Phone *
                        {errors.phone && <span className="text-red-500 ml-2 normal-case">{errors.phone}</span>}
                      </label>
                      <input 
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="Your Phone" 
                        className={`w-full px-4 py-3 rounded-lg border transition-all text-sm ${
                          errors.phone 
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
                            : 'border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#007bff]/10 focus:border-[#007bff]'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Address */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-tight">
                      Address *
                      {errors.address && <span className="text-red-500 ml-2 normal-case">{errors.address}</span>}
                    </label>
                    <input 
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Your Address" 
                      className={`w-full px-4 py-3 rounded-lg border transition-all text-sm ${
                        errors.address 
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
                          : 'border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#007bff]/10 focus:border-[#007bff]'
                      }`}
                    />
                  </div>

                  {/* Message */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-tight">
                      Case Description *
                      {errors.message && <span className="text-red-500 ml-2 normal-case">{errors.message}</span>}
                    </label>
                    <textarea 
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      placeholder="Your Message" 
                      rows={4}
                      className={`w-full px-4 py-3 rounded-lg border transition-all resize-none text-sm ${
                        errors.message 
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
                          : 'border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#007bff]/10 focus:border-[#007bff]'
                      }`}
                    ></textarea>
                  </div>

                  {/* Consent Checkbox */}
                  <div className="flex items-start gap-2.5 bg-white p-3 border border-blue-50 rounded-lg">
                    <input 
                      type="checkbox" 
                      id="consent" 
                      checked={consent}
                      onChange={handleConsentChange}
                      className="mt-1 w-3.5 h-3.5 cursor-pointer accent-[#007bff]" 
                    />
                    <label htmlFor="consent" className="text-[11px] leading-tight text-gray-500 cursor-pointer">
                      I agree to receive updates via <span className="font-bold text-gray-800">RCS, SMS, WhatsApp & Email.</span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button 
                    type="submit" 
                    disabled={loading}
                    className={`w-full bg-[#007bff] text-white font-bold py-4 rounded-xl transition-all text-base shadow-lg shadow-blue-50 uppercase tracking-widest mt-2 ${
                      loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-600 active:scale-[0.98]'
                    }`}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Sending...
                      </span>
                    ) : (
                      'Submit Now'
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

  
    </div>
  );
}
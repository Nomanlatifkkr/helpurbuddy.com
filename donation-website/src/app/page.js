'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Heart, Users, Utensils, IndianRupee, 
  Search, ShieldCheck, Play, 
  Award, Image as ImageIcon, Video,
  Phone, Mail, Instagram, ChevronRight,
  UserPlus, Send, Heart as HeartOutline,
  MessageCircle, Volume2, VolumeX
} from 'lucide-react';
import useMobile from '../hooks/useMobile';
import axios from 'axios';
import toast from 'react-hot-toast';
import { campaignAPI } from '../lib/api/campaignAPI';
import { settingsAPI } from '../lib/api/settingsAPI';

// Import images
import helImage from '../images/hel.jpg';
import eduImage from '../images/edu.jpg';
import bannerImage from '../images/banner.png';
import volImage from '../images/vol.jpg';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// WhatsApp SVG Icon Component
const WhatsAppIcon = ({ size = 24, className = "" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.226 1.36.194 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.76.982.998-3.675-.236-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.897 6.994c-.004 5.45-4.438 9.88-9.888 9.88m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.333.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.333 11.893-11.893 0-3.18-1.24-6.162-3.495-8.411"/>
  </svg>
);

// Filled Heart SVG Icon Component
const HeartFilled = ({ size = 24, className = "", color = "currentColor" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill={color} 
    className={className}
  >
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
  </svg>
);

// Dynamic Banner Component - FIXED: Video starts immediately, text visible
const DynamicBanner = ({ bannerData, isMobile }) => {
  const router = useRouter();
  const [showVideo, setShowVideo] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    // Show video immediately if video type
    if (bannerData?.mediaType === 'uploaded-video' || bannerData?.mediaType === 'external-video') {
      setShowVideo(true);
    }
  }, [bannerData]);

  if (!bannerData || !bannerData.isActive) {
    return (
      <div className={`relative ${isMobile ? 'aspect-[14/10] mt-16' : 'lg:aspect-auto lg:h-[80vh]'} overflow-hidden`}>
        <img
          src={bannerImage.src}
          alt="Default Banner"
          className="w-full h-full object-cover brightness-[0.45]"
        />
        <div className="absolute inset-0 bg-black/30 flex items-center px-6 lg:px-20 z-20">
          <div className="max-w-4xl">
            <h1 className="text-3xl lg:text-5xl xl:text-6xl font-black text-white mb-4 lg:mb-6 leading-tight">
              Welcome to ELPURBUDDY Foundation
            </h1>
            <p className="text-base lg:text-xl text-white/90 mb-8 lg:mb-10 max-w-2xl">
              Making a difference in communities through compassion and action
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => router.push('/')}
                className="bg-[#FF4500] hover:bg-orange-600 text-white px-8 py-3.5 rounded-xl font-bold text-sm lg:text-base shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <HeartFilled size={18} color="white" /> Donate Now
              </button>
              <button 
                onClick={() => router.push('/causes')}
                className="bg-white/20 backdrop-blur-md border-2 border-white/30 hover:bg-white/30 text-white px-8 py-3.5 rounded-xl font-bold text-sm lg:text-base transition-all active:scale-95"
              >
                Explore Causes
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const renderVideo = () => {
    if (bannerData.mediaType === 'uploaded-video' && bannerData.video?.url) {
      return (
        <video
          key="uploaded-video"
          autoPlay
          loop
          muted={isMuted}
          playsInline
          className="w-full h-full object-cover"
        >
          <source src={bannerData.video.url} type={`video/${bannerData.video.format || 'mp4'}`} />
          Your browser does not support the video tag.
        </video>
      );
    } else if (bannerData.mediaType === 'external-video' && bannerData.externalVideoUrl) {
      // Handle YouTube/Vimeo embeds
      if (bannerData.externalVideoUrl.includes('youtube.com') || bannerData.externalVideoUrl.includes('youtu.be')) {
        const videoId = bannerData.externalVideoUrl.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)?.[1];
        if (videoId) {
          return (
            <iframe
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&modestbranding=1&rel=0&disablekb=1`}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              frameBorder="0"
              title="Banner Video"
            />
          );
        }
      } else if (bannerData.externalVideoUrl.includes('vimeo.com')) {
        const videoId = bannerData.externalVideoUrl.match(/vimeo\.com\/(\d+)/)?.[1];
        if (videoId) {
          return (
            <iframe
              src={`https://player.vimeo.com/video/${videoId}?autoplay=1&muted=1&loop=1&background=1&controls=0`}
              className="w-full h-full"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              frameBorder="0"
              title="Banner Video"
            />
          );
        }
      }
    }
    return null;
  };

  const renderImage = () => {
    if (bannerData.image?.url) {
      return (
        <img
          src={bannerData.image.url}
          alt={bannerData.altText || bannerData.title || "Banner Image"}
          className="w-full h-full object-cover"
        />
      );
    }
    return (
      <img
        src={bannerImage.src}
        alt="Default Banner"
        className="w-full h-full object-cover"
      />
    );
  };

  return (
    <div className={`relative ${isMobile ? 'aspect-[14/10] mt-16' : 'lg:aspect-auto lg:h-[80vh]'} overflow-hidden`}>
      {/* Background with overlay */}
      <div className="absolute inset-0 bg-black/30 z-10" />
      
      {/* Media Container */}
      <div className="absolute inset-0">
        {showVideo && (bannerData.mediaType === 'uploaded-video' || bannerData.mediaType === 'external-video') ? (
          renderVideo()
        ) : (
          renderImage()
        )}
      </div>

      {/* Content Overlay - FIXED: Better visibility with higher z-index and opacity */}
      

      {/* Video Controls (only for uploaded videos) */}
      {(bannerData.mediaType === 'uploaded-video' && bannerData.video?.url) && (
        <div className="absolute bottom-6 right-6 z-40">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="bg-black/60 backdrop-blur-md text-white p-2.5 rounded-full hover:bg-black/80 transition-colors border border-white/20"
          >
            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
        </div>
      )}
    </div>
  );
};

// Mobile categories with icons
const CATEGORIES_MOBILE = [
  { id: 'all', name: 'All', icon: '📋' },
  { id: 'food-support', name: 'Food', icon: '🍱' },
  { id: 'healthcare-support', name: 'Health', icon: '🏥' },
  { id: 'education', name: 'Education', icon: '📚' },
  { id: 'animal-welfare', name: 'Animals', icon: '🐶' },
  { id: 'child-care', name: 'Child Care', icon: '👶' },
  { id: 'community-development', name: 'Community', icon: '🏘️' },
];

// Updated Transparency cards for mobile
const TRANSPARENCY_CARDS_MOBILE = [
  { 
    title: "Donor Recognition", 
    color: "bg-gradient-to-br from-red-400 to-red-600",
    icon: <Award className="text-white" size={32} />,
    description: "Every donation is acknowledged with the donor's name"
  },
  { 
    title: "Photo Documentation", 
    color: "bg-gradient-to-br from-teal-400 to-teal-600",
    icon: <ImageIcon className="text-white" size={32} />,
    description: "Visual proof of every donor's contribution"
  },
  { 
    title: "Video Documentation", 
    color: "bg-gradient-to-br from-indigo-500 to-indigo-700",
    icon: <Video className="text-white" size={32} />,
    description: "Video evidence showing real impact"
  },
  { 
    title: "Volunteer Contribution", 
    color: "bg-gradient-to-br from-orange-400 to-orange-600",
    icon: <Users className="text-white" size={32} />,
    description: "Tracking volunteer efforts and impact"
  }
];

// Desktop categories
const CATEGORIES_DESKTOP = [
  { id: 'all', name: 'All' },
  { id: 'food-support', name: 'Food' },
  { id: 'healthcare-support', name: 'Health' },
  { id: 'education', name: 'Education' },
  { id: 'animal-welfare', name: 'Animals' },
  { id: 'child-care', name: 'Child Care' },
  { id: 'community-development', name: 'Community' }
];

// Contact Form Component
const ContactForm = ({ isMobile }) => {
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
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleConsentChange = (e) => {
    setConsent(e.target.checked);
  };

  const validateForm = () => {
    const newErrors = {};
    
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
      const submissionData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        message: formData.message,
        consent: consent,
        recaptchaToken: 'dummy-recaptcha-token'
      };

      const response = await submitContactForm(submissionData);
      
      if (response && response.success === true) {
        toast.success('✅ Your message has been sent successfully! We will get back to you soon.');
        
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

  if (isMobile) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-[0_15px_40px_rgba(0,0,0,0.03)] border border-gray-50 mt-8">
        <h2 className="text-xl font-bold text-center text-[#1a1a1a] mb-6">Quick Contact Form</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div className="grid grid-cols-1 gap-4">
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
    );
  }

  return (
    <div className="bg-[#FAFAFA] rounded-[2rem] p-8 lg:p-10 border border-gray-100 shadow-sm relative">
      <h3 className="text-center font-bold italic text-gray-800 text-2xl lg:text-3xl mb-10 flex items-center justify-center gap-2">
        <HeartOutline size={28} className="text-red-500" /> Quick Contact Form
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-black text-gray-800 tracking-tight uppercase">
              Name *
              {errors.name && <span className="text-red-500 ml-2 normal-case text-xs">{errors.name}</span>}
            </label>
            <input 
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Your Name" 
              className={`w-full bg-white border border-gray-200 rounded-xl px-5 py-4 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all resize-none shadow-sm ${
                errors.name ? 'border-red-300' : ''
              }`}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-black text-gray-800 tracking-tight uppercase">
              Email *
              {errors.email && <span className="text-red-500 ml-2 normal-case text-xs">{errors.email}</span>}
            </label>
            <input 
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Your Email" 
              className={`w-full bg-white border border-gray-200 rounded-xl px-5 py-4 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all resize-none shadow-sm ${
                errors.email ? 'border-red-300' : ''
              }`}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-black text-gray-800 tracking-tight uppercase">
              Phone *
              {errors.phone && <span className="text-red-500 ml-2 normal-case text-xs">{errors.phone}</span>}
            </label>
            <input 
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="Your Phone" 
              className={`w-full bg-white border border-gray-200 rounded-xl px-5 py-4 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all resize-none shadow-sm ${
                errors.phone ? 'border-red-300' : ''
              }`}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-black text-gray-800 tracking-tight uppercase">
              Address *
              {errors.address && <span className="text-red-500 ml-2 normal-case text-xs">{errors.address}</span>}
            </label>
            <input 
              type="text"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Your Address" 
              className={`w-full bg-white border border-gray-200 rounded-xl px-5 py-4 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all resize-none shadow-sm ${
                errors.address ? 'border-red-300' : ''
              }`}
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-black text-gray-800 tracking-tight uppercase">
            Case Description *
            {errors.message && <span className="text-red-500 ml-2 normal-case text-xs">{errors.message}</span>}
          </label>
          <textarea 
            name="message"
            value={formData.message}
            onChange={handleInputChange}
            placeholder="Your Message"
            rows={4}
            className={`w-full bg-white border border-gray-200 rounded-xl px-5 py-4 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all resize-none shadow-sm ${
              errors.message ? 'border-red-300' : ''
            }`}
          />
        </div>
        
        {/* Consent Checkbox for Desktop */}
        <div className="flex items-start gap-2.5 bg-white p-4 border border-blue-50 rounded-xl">
          <input 
            type="checkbox" 
            id="desktop-consent" 
            checked={consent}
            onChange={handleConsentChange}
            className="mt-1 w-4 h-4 cursor-pointer accent-[#007bff]" 
          />
          <label htmlFor="desktop-consent" className="text-xs leading-tight text-gray-500 cursor-pointer">
            I agree to receive updates via <span className="font-bold text-gray-800">RCS, SMS, WhatsApp & Email.</span>
          </label>
        </div>
        
        <div className="flex justify-center pt-2">
          <button 
            type="submit" 
            disabled={loading}
            className={`bg-[#007BFF] hover:bg-blue-600 text-white px-12 py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] shadow-xl transition-all active:scale-95 flex items-center gap-3 ${
              loading ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Sending...
              </>
            ) : (
              <>
                <HeartFilled size={18} color="white" /> Send Message
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

// Contact Info Component
const ContactInfo = () => (
  <div className="space-y-4">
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

    <p className="text-lg font-medium text-gray-700 leading-relaxed max-w-sm">
      No.6, Dhanammal street, Spurtank road, chetpet Chennai 600-031
    </p>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      <div>
        <h4 className="text-xl font-bold text-[#1a1a1a] mb-1.5">Call Us</h4>
        <a href="tel:+918069169691" className="text-base font-bold text-gray-500 hover:text-[#007bff] transition-colors">
          +91 8069169691
        </a>
      </div>
      <div>
        <h4 className="text-xl font-bold text-[#1a1a1a] mb-1.5">Email Us</h4>
        <a href="mailto:founder@ELPURBUDDY.org" className="text-base font-bold text-gray-500 hover:text-[#007bff] transition-colors">
          founder@ELPURBUDDY.org
        </a>
      </div>
    </div>
  </div>
);

// Main App Component
const App = () => {
  const router = useRouter();
  const { isMobile } = useMobile();
  const [tappedItem, setTappedItem] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filteredCampaigns, setFilteredCampaigns] = useState([]);
  const [bannerData, setBannerData] = useState(null);
  const [loadingBanner, setLoadingBanner] = useState(true);

  // Fetch banner data from backend
  useEffect(() => {
    const fetchBannerData = async () => {
      try {
        setLoadingBanner(true);
        const response = await settingsAPI.getBanner();
        
        if (response.success && response.data) {
          setBannerData(response.data);
        } else {
          // Use default banner if API fails
          setBannerData({
            mediaType: 'image',
            image: { url: bannerImage.src },
            isActive: true
          });
        }
      } catch (error) {
        console.error('Failed to fetch banner:', error);
        // Fallback to default banner
        setBannerData({
          mediaType: 'image',
          image: { url: bannerImage.src },
          isActive: true
        });
      } finally {
        setLoadingBanner(false);
      }
    };

    fetchBannerData();
  }, []);

  // Fetch campaigns on component mount
  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        const response = await campaignAPI.getAllCampaigns();
        
        // Handle different response structures
        if (response.data?.success) {
          setCampaigns(response.data.data || []);
          setFilteredCampaigns(response.data.data || []);
        } else if (response.success) {
          setCampaigns(response.data || []);
          setFilteredCampaigns(response.data || []);
        } else {
          // If API returns data directly
          setCampaigns(response.data || []);
          setFilteredCampaigns(response.data || []);
        }
      } catch (error) {
        console.error('Failed to fetch campaigns:', error);
        toast.error('Failed to load campaigns');
        setCampaigns([]);
        setFilteredCampaigns([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, []);

  // Apply filters whenever activeCategory or searchQuery changes
  useEffect(() => {
    const applyFilters = () => {
      if (!campaigns.length) {
        setFilteredCampaigns([]);
        return;
      }

      let result = [...campaigns];

      // Apply category filter
      if (activeCategory !== 'all') {
        result = result.filter(campaign => {
          const categorySlug = campaign.category?.slug?.toLowerCase() || '';
          const categoryName = campaign.category?.name?.toLowerCase() || '';
          const activeCat = activeCategory.toLowerCase();
          
          return categorySlug === activeCat || 
                 categoryName === activeCat ||
                 categorySlug?.includes(activeCat) ||
                 categoryName?.includes(activeCat);
        });
      }

      // Apply search filter
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase().trim();
        result = result.filter(campaign => {
          // Search in title
          if (campaign.title?.toLowerCase().includes(query)) return true;
          
          // Search in short description
          if (campaign.shortDescription?.toLowerCase().includes(query)) return true;
          
          // Search in category name
          if (campaign.category?.name?.toLowerCase().includes(query)) return true;
          
          // Search in subcategory name
          if (campaign.subCategory?.name?.toLowerCase().includes(query)) return true;
          
          // Search in keywords
          if (campaign.keywords?.some(keyword => 
            keyword?.toLowerCase().includes(query)
          )) return true;
          
          return false;
        });
      }

      setFilteredCampaigns(result);
    };

    applyFilters();
  }, [activeCategory, searchQuery, campaigns]);

  const handleDonateNowClick = (campaign) => {
    const categorySlug = campaign.category?.slug || 'food-support';
    const subCategorySlug = campaign.subCategory?.slug || campaign._id;
    
    // Navigate to: causes/[category]/[subcategory]
    router.push(`/causes/${categorySlug}/${subCategorySlug}`);
  };

  const handleHeroDonateClick = () => {
    if (filteredCampaigns.length > 0) {
      const firstCampaign = filteredCampaigns[0];
      handleDonateNowClick(firstCampaign);
    } else {
      toast.error('No campaigns available');
    }
  };

  const handleVolunteerClick = () => {
    router.push('/volunteer');
  };

  const handleCardTap = (index) => {
    if (tappedItem === index) {
      setTappedItem(null);
    } else {
      setTappedItem(index);
    }
  };

  const handleCloseAll = () => {
    setTappedItem(null);
  };

  // For mobile, show first 8 filtered campaigns
  const displayCampaigns = isMobile ? filteredCampaigns.slice(0, 8) : filteredCampaigns;

  // ============ MOBILE VIEW ============
  if (isMobile) {
    return (
      <div 
        className="min-h-screen bg-white font-sans mt-12"
        onClick={handleCloseAll}
      >
        <main>
          {/* HERO SECTION - FIXED: Added margin-top (mt-16) for better visibility */}
          <section className="relative">
            {loadingBanner ? (
              <div className="w-full h-[300px] bg-gray-200 animate-pulse" />
            ) : (
              <DynamicBanner bannerData={bannerData} isMobile={true} />
            )}
          </section>

          {/* MAKE A DIFFERENCE BANNER */}
          <section className="px-4 mt-6">
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-4 text-white text-center">
              <h2 className="text-lg font-bold mb-1">Together for Better HEALTH CARE</h2>
              <p className="text-sm opacity-90 mb-4">Support our causes and help transform lives across communities</p>
              
              {/* SEARCH BAR */}
              <div className="relative mt-3">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  placeholder="Search and give to what matters most to you..."
                  className="w-full p-3 pl-10 pr-4 rounded-lg text-gray-800 text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* CATEGORY FILTER - Icons only */}
          <section className="px-4 mt-6">
            <div className="flex overflow-x-auto gap-3 pb-2 no-scrollbar">
              {CATEGORIES_MOBILE.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex flex-col items-center justify-center min-w-[70px] p-3 rounded-2xl border-2 transition-all ${
                    activeCategory === cat.id 
                    ? 'bg-black border-black text-white shadow-md' 
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  <span className="text-2xl mb-1">{cat.icon}</span>
                  <span className="text-xs font-bold whitespace-nowrap">{cat.name}</span>
                </button>
              ))}
            </div>
          </section>

          {/* CAUSES GRID */}
          <section className="px-4 mt-6 mb-8">
            {loading ? (
              <div className="flex justify-center py-10">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {displayCampaigns.map((campaign, idx) => (
                  <div 
                    key={campaign._id} 
                    className="group relative"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCardTap(idx);
                    }}
                  >
                    <div className="relative aspect-[3/4] rounded-[24px] overflow-hidden shadow-md">
                      <img 
                        src={campaign.featuredImage?.url || '/default-image.jpg'} 
                        alt={campaign.title} 
                        className={`w-full h-full object-cover transition-transform duration-700 ${
                          tappedItem === idx ? 'scale-110' : 'group-hover:scale-110'
                        }`}
                      />
                      
                      {/* Top Left - Heart Icon */}
                      <div className="absolute top-1.5 left-1.5 bg-white/20 backdrop-blur-md p-1 rounded-full border border-white/30">
                        <div className="bg-red-500 p-0.5 rounded-full">
                          <HeartFilled size={8} color="white" />
                        </div>
                      </div>

                      {/* Top Right - WhatsApp Icon */}
                      <div className="absolute top-1.5 right-1.5 bg-white/20 backdrop-blur-md p-1 rounded-full border border-white/30">
                        <div className="bg-[#25D366] p-0.5 rounded-full">
                          <WhatsAppIcon size={8} className="text-white" />
                        </div>
                      </div>

                      {/* Bottom Card Label */}
                      <div className={`absolute bottom-2 left-2 right-2 transition-all duration-500 ${
                        tappedItem === idx ? 'opacity-0 -translate-y-4' : 'opacity-100'
                      }`}>
                        <div className="bg-white/60 backdrop-blur-sm p-2 rounded-xl shadow-sm border border-white/30">
                          <p className="font-extrabold text-gray-900 text-xs leading-tight">
                            {campaign.title.length > 30 ? `${campaign.title.substring(0, 30)}...` : campaign.title}
                          </p>
                          <p className="text-[9px] font-bold text-gray-700 uppercase tracking-tighter">
                            ₹{campaign.basePrice} Donation
                          </p>
                        </div>
                      </div>

                      {/* Donate Now Button */}
                      <div className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${
                        tappedItem === idx ? 'opacity-100' : 'opacity-0'
                      }`}>
                        <button
                          onClick={() => handleDonateNowClick(campaign)}
                          className="bg-[#FF4500] text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-2xl flex items-center gap-1"
                        >
                          <HeartFilled size={12} color="white" /> Donate Now
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* UPDATED TRANSPARENCY SECTION */}
          <section className="px-4 mt-8 mb-8">
            <h2 className="text-2xl font-black mb-6 text-gray-800 text-center">Our Commitment to Transparency</h2>
            <div className="grid grid-cols-1 gap-4">
              {TRANSPARENCY_CARDS_MOBILE.map((card, index) => (
                <div 
                  key={index} 
                  className={`${card.color} text-white p-6 rounded-2xl shadow-lg transform transition-all hover:scale-[1.02] active:scale-[0.98]`}
                >
                  <div className="flex items-start gap-4">
                    <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                      {card.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-2">{card.title}</h3>
                      <p className="text-sm opacity-90">{card.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* HEALTHCARE BANNER */}
          <section className="px-4 mt-4 mb-8">
            <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white rounded-xl overflow-hidden">
              <div className="p-6 text-center">
                <h2 className="text-2xl font-black mb-3">HEALTHCARE</h2>
                <button 
                  onClick={() => router.push('/causes/healthcare-support')}
                  className="bg-white text-blue-700 px-6 py-2.5 rounded-lg font-bold text-sm"
                >
                  EXPLORE NOW
                </button>
              </div>
            </div>
          </section>

          {/* EDUCATION BANNER */}
          <section className="px-4 mt-4 mb-8">
            <div className="relative h-[200px] rounded-xl overflow-hidden">
              <img
                src={eduImage.src}
                alt="Education"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-center text-white">
                <h2 className="text-2xl font-black mb-3">EDUCATION</h2>
                <button 
                  onClick={() => router.push('/causes/education')}
                  className="bg-white text-blue-700 px-6 py-2 rounded-lg font-bold text-sm"
                >
                  EXPLORE NOW
                </button>
              </div>
            </div>
          </section>

          {/* STATS SECTION */}
          <section className="px-4 mb-8">
            <div className="bg-white rounded-lg shadow-xl p-4 border border-gray-50 grid grid-cols-2 gap-4">
              {[
                { icon: <Users className="text-red-500" />, val: '6.52 L+', lab: 'Active Donors' },
                { icon: <IndianRupee className="text-orange-500" />, val: '₹343.46 Cr+', lab: 'Donation Raised' },
                { icon: <Utensils className="text-pink-500" />, val: '115.94 L+', lab: 'Meals Served' },
                { icon: <HeartFilled className="text-red-500" />, val: '6.73 L+', lab: 'Donations Made' }
              ].map((s, i) => (
                <div key={i} className="flex flex-col items-center text-center p-3">
                  <div className="mb-2">{React.cloneElement(s.icon, { size: 20 })}</div>
                  <div className="text-base font-black text-gray-900">{s.val}</div>
                  <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{s.lab}</div>
                </div>
              ))}
            </div>
          </section>

          <div className="h-10" />
        </main>
      </div>
    );
  }

  // ============ DESKTOP VIEW ============
  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900 relative overflow-x-hidden antialiased font-sans mt-15 b">
      
      {/* Floating Side Tab - Donate Monthly */}
      <div className="fixed right-0 top-1/2 -translate-y-1/2 z-[90] hidden lg:block">
        <button className="bg-[#FF4D00] text-white py-5 px-2.5 rounded-l-xl shadow-xl flex flex-col items-center gap-2 group transition-all hover:pr-4">
          <span className="[writing-mode:vertical-lr] font-black tracking-widest text-[9px] uppercase">Donate Monthly</span>
          <HeartFilled size={14} color="white" className="group-hover:scale-110 transition-transform" />
        </button>
      </div>

      {/* Single WhatsApp Chat Bubble */}
      <div className="fixed bottom-6 right-6 z-[100]">
        <a 
          href="https://wa.me/918069169691?text=Hello%20ELPURBUDDY%20Foundation,%20I%20would%20like%20to%20donate" 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-[#25D366] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center justify-center"
        >
          <WhatsAppIcon size={24} />
        </a>
      </div>

      <main className="flex-1">
        {/* Hero Section */}
        {loadingBanner ? (
          <div className="aspect-[14/10] lg:aspect-auto lg:h-[80vh] bg-gray-200 animate-pulse" />
        ) : (
          <DynamicBanner bannerData={bannerData} isMobile={false} />
        )}

        {/* Stats Section */}
        <section className="px-4 lg:px-20 -mt-6 lg:-mt-12 relative z-10 max-w-[1000px] mx-auto mb-12">
          <div className="bg-white rounded-lg shadow-xl p-4 lg:p-7 border border-gray-50 grid grid-cols-4 gap-2">
            {[
              { icon: <Users className="text-red-500" />, val: '6.52 L+', lab: 'Active Donors' },
              { icon: <IndianRupee className="text-orange-500" />, val: '₹343.46 Cr+', lab: 'Donation Raised' },
              { icon: <Utensils className="text-pink-500" />, val: '115.94 L+', lab: 'Meals Served' },
              { icon: <HeartFilled className="text-red-500" />, val: '6.73 L+', lab: 'Donations Made' }
            ].map((s, i) => (
              <div key={i} className="flex flex-col items-center text-center">
                <div className="mb-1.5">{React.cloneElement(s.icon, { size: 16 })}</div>
                <div className="text-[11px] lg:text-base font-black text-gray-900">{s.val}</div>
                <div className="text-[7px] lg:text-[9px] text-gray-400 font-black uppercase tracking-widest">{s.lab}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Why ELPURBUDDY Section */}
        <section className="px-5 lg:px-20 max-w-[1440px] mx-auto mb-12">
          <div className="text-center mb-8">
            <h2 className="text-xl lg:text-2xl font-black text-gray-900 mb-4">Why ELPURBUDDY?</h2>
            <p className="text-sm lg:text-base text-gray-600 max-w-3xl mx-auto leading-relaxed">
              ELPURBUDDY Foundation operates with 100% transparency, ensuring that every donation directly supports those in need. 
              Our mission is to alleviate hunger and uplift communities through food, education, and healthcare, focusing on 
              long-term solutions that create lasting change. We provide regular updates, allowing donors to see the tangible 
              impact of their contributions. Together, we can transform lives and build a brighter future.
            </p>
          </div>
        </section>

        {/* ================= OUR CAUSES ================= */}
        <section className="px-6 lg:px-20 max-w-[1440px] mx-auto mb-20">
          {/* Title */}
          <h2 className="text-3xl font-black text-center mb-6">Our Causes</h2>

          {/* Search */}
          <div className="max-w-xl mx-auto mb-6 relative">
            <input
              placeholder="Search and give to what matters most to you..."
              className="w-full bg-white rounded-lg py-3 pl-12 pr-4 text-sm shadow border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {CATEGORIES_DESKTOP.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-6 py-2.5 rounded-lg text-xs font-bold border-2 transition
                  ${activeCategory === cat.id
                    ? 'bg-black text-white border-black shadow-md' 
                    : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                  }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Causes Grid */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayCampaigns.map((campaign, idx) => (
                <div 
                  key={campaign._id} 
                  className="group cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCardTap(idx);
                  }}
                >
                  <div className="relative aspect-[3/4] rounded-[24px] overflow-hidden shadow-md">
                    <img 
                      src={campaign.featuredImage?.url || '/default-image.jpg'} 
                      alt={campaign.title} 
                      className={`w-full h-full object-cover transition-transform duration-700 ${
                        tappedItem === idx ? 'scale-110' : 'group-hover:scale-110'
                      }`}
                    />
                    
                    {/* Top Right - Heart Icon */}
                    <div className="absolute top-3 left-3 bg-white/20 backdrop-blur-md p-2 rounded-full border border-white/30">
                      <div className="bg-red-500 p-1.5 rounded-full">
                        <HeartFilled size={14} color="white" />
                      </div>
                    </div>

                    {/* Top Right - WhatsApp Icon */}
                    <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-md p-2 rounded-full border border-white/30">
                      <div className="bg-[#25D366] p-1.5 rounded-full">
                        <WhatsAppIcon size={14} className="text-white" />
                      </div>
                    </div>

                    {/* Bottom Card Label */}
                    <div className={`absolute bottom-3 left-3 right-3 transition-all duration-500 ${
                      tappedItem === idx ? 'opacity-0 -translate-y-4' : 'opacity-100'
                    }`}>
                      <div className="bg-white/95 backdrop-blur-sm p-3 rounded-xl shadow-sm border border-gray-100">
                        <p className="font-extrabold text-gray-900 text-sm leading-tight">
                          {campaign.title.length > 40 ? `${campaign.title.substring(0, 40)}...` : campaign.title}
                        </p>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">
                          ₹{campaign.basePrice} Donation
                        </p>
                      </div>
                    </div>

                    {/* Donate Now Button */}
                    <div className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${
                      tappedItem === idx ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}>
                      <button
                        onClick={() => handleDonateNowClick(campaign)}
                        className="bg-[#FF4500] text-white px-6 py-3 rounded-xl font-bold text-sm shadow-2xl flex items-center gap-2"
                      >
                        <HeartFilled size={14} color="white" /> Donate Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Commitment to Transparency Section */}
        <section className="px-5 lg:px-20 max-w-[1440px] mx-auto mb-20 py-16 bg-gray-50/50 rounded-[2rem]">
          <div className="text-center mb-14">
            <h2 className="text-2xl lg:text-4xl font-black text-gray-900 leading-tight">
               Our Commitment to <span className="text-[#2B7FFF]">Transparency</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-16 max-w-4xl mx-auto">
             {[
               { t: 'Donor Recognition', d: "Every donation is acknowledged with the donor's name, creating a transparent record of contributions.", icon: <Award className="text-[#4285F4]" />, bg: 'bg-blue-50' },
               { t: 'Photo Documentation', d: "Every donor's contribution is backed with photo proof, showing the true impact of their support.", icon: <ImageIcon className="text-[#FBBC05]" />, bg: 'bg-yellow-50' },
               { t: 'Video Documentation', d: "Transparency in every donor contribution is shown through video, highlighting the real difference their support makes.", icon: <Video className="text-[#EA4335]" />, bg: 'bg-red-50' }
             ].map((it, i) => (
               <div key={i} className="flex flex-col items-center text-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                 <div className={`w-20 h-20 ${it.bg} rounded-2xl flex items-center justify-center mb-5 shadow-sm`}>
                   {React.cloneElement(it.icon, { size: 36, strokeWidth: 1.5 })}
                 </div>
                 <h3 className="text-lg lg:text-xl font-black text-gray-900 mb-3">{it.t}</h3>
                 <p className="text-xs lg:text-sm text-gray-600 leading-relaxed">{it.d}</p>
               </div>
             ))}
          </div>
        </section>

        {/* Impact Explorer */}
        <section className="hidden md:block mt-10">
          <div className="grid grid-cols-2 h-[420px]">
            {/* EDUCATION */}
            <div className="relative">
              <img
                src={eduImage.src}
                alt="Education"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="bg-white rounded-full w-56 h-56 flex flex-col items-center justify-center text-center">
                  <p className="tracking-widest text-sm">EDUCATION</p>
                  <h2 className="text-4xl font-black my-2">2025</h2>
                  <button
                    onClick={() => router.push('/causes/education')}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-bold"
                  >
                    EXPLORE NOW
                  </button>
                </div>
              </div>
            </div>

            {/* HEALTHCARE */}
            <div className="relative">
              <img
                src={helImage.src}
                alt="Healthcare"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-center text-white">
                <h2 className="text-4xl font-black mb-4">HEALTHCARE</h2>
                <button
                  onClick={() => router.push('/causes/healthcare-support')}
                  className="bg-blue-500 hover:bg-blue-600 px-6 py-2 rounded-lg text-sm font-bold"
                >
                  EXPLORE NOW
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Footer Banner */}
        <section className="px-5 py-16 lg:px-20 bg-gradient-to-r from-blue-600 mt-50 m-10 rounded-2xl to-blue-800">
          <div className="text-center text-white">
             <h3 className="text-xl lg:text-3xl font-black mb-3 uppercase tracking-tight">Together for Better HEALTH CARE</h3>
             <p className="text-sm lg:text-base text-blue-100 opacity-90 mb-8 max-w-2xl mx-auto">
               Support our causes and help transform lives across communities
             </p>
             <button 
               onClick={handleHeroDonateClick}
               disabled={filteredCampaigns.length === 0}
               className={`bg-white text-blue-600 px-10 py-3.5 rounded-lg font-black text-sm uppercase shadow-2xl active:scale-95 transition-all hover:bg-gray-100 flex items-center gap-2 mx-auto ${
                 filteredCampaigns.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
               }`}
             >
               <HeartFilled size={16} color="#2B7FFF" /> Make a difference Today
             </button>
          </div>
        </section>

        {/* Become a Volunteer Section */}
        <section className="px-5 lg:px-20 py-16 max-w-[1440px] mx-auto">
          <div className="relative bg-[#FFF9F9] rounded-[2.5rem] p-8 lg:p-16 flex flex-col lg:flex-row items-center gap-10 lg:gap-20 overflow-hidden shadow-sm border border-pink-50">
            <div className="absolute top-6 right-6 lg:top-10 lg:right-10 z-20 animate-bounce duration-2000">
               <div className="bg-[#60A5FA] text-white px-5 py-2.5 rounded-full shadow-lg flex items-center gap-2 border border-white/20">
                  <HeartFilled size={12} color="white" />
                  <span className="text-[11px] lg:text-[13px] font-black tracking-tight whitespace-nowrap">Lokesh donated ₹1200 for thaali</span>
               </div>
            </div>
            <div className="w-full lg:w-1/2 flex justify-center lg:justify-start">
               <div className="relative w-full max-w-sm lg:max-w-md">
                 <img src={volImage.src} alt="Volunteer" className="w-full h-auto drop-shadow-xl rounded-2xl shadow" />
                 <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full aspect-square bg-pink-100/50 rounded-full blur-2xl" />
               </div>
            </div>
            <div className="w-full lg:w-1/2 flex flex-col gap-5 text-center lg:text-left">
              <h2 className="text-3xl lg:text-5xl font-black text-gray-900 leading-tight flex items-center gap-2">
                <HeartFilled size={32} color="#FF4D00" /> Become a Volunteer
              </h2>
              <p className="text-xs lg:text-sm text-gray-500 font-bold leading-relaxed opacity-80 uppercase tracking-wide">
                Welcome to ELPURBUDDY FOUNDATION! We invite you to engage with us and support our mission to impact our community positively. Your involvement helps us provide nutritious meals to the homeless, distribute essential items like eggs and milk to needy families... Get involved today and make a difference!
              </p>
              <div className="pt-4">
                <button 
                  onClick={handleVolunteerClick}
                  className="bg-[#007BFF] hover:bg-blue-600 text-white px-10 py-4 rounded-xl font-black text-xs lg:text-sm uppercase tracking-widest shadow-xl transition-all active:scale-95 flex items-center justify-center lg:justify-start gap-3 w-fit mx-auto lg:mx-0"
                >
                  <UserPlus size={20} /> Become a Volunteer
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Get In Touch Section */}
        <section className="px-5 lg:px-20 py-16 max-w-[1440px] mx-auto relative">
          
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-6 relative">
             <div className="space-y-1">
                <h2 className="text-[28px] lg:text-[40px] font-black text-[#2B7FFF] tracking-tight flex items-center gap-2">
                  <HeartFilled size={32} color="#2B7FFF" /> Get In Touch
                </h2>
                <p className="text-xl lg:text-2xl font-bold text-gray-900">Reach out us. We are here to help you.</p>
             </div>
             
             {/* Live Donation Toast Notification */}
             <div className="lg:absolute lg:right-0 lg:top-0 animate-bounce-slow">
               <div className="bg-[#60A5FA] text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 border border-white/20">
                  <HeartFilled size={14} color="white" />
                  <span className="text-sm font-black tracking-tight whitespace-nowrap">Mayur Patil donated ₹60 for homeless</span>
               </div>
             </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-10 lg:gap-20 items-start">
            {/* Left Side: Contact Methods */}
            <div className="space-y-4">
               <ContactInfo />
               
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
                     src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.536750388902!2d80.2435031758652!3d13.065147587258814!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a5266107f917547%3A0x6335a092795a6ec8!2sELPURBUDDY%20Foundation!5e0!3m2!1sen!2sin!4v1703901234567!5m2!1sen!2sin" 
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

            {/* Right Side: Quick Contact Form */}
            <ContactForm isMobile={false} />
          </div>
        </section>

        {/* Basic Footer Info */}
        <footer className="py-10 border-t border-gray-100 px-5 text-center">
           <div className="h-8 md:h-9 px-3 rounded-lg inline-flex items-center bg-gradient-to-r from-orange-500 to-red-600 text-white font-black text-[10px] tracking-tighter shadow-sm mb-4">
              <HeartFilled size={12} color="white" className="mr-2" /> ELPURBUDDY FOUNDATION
           </div>
           <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">© 2024 ELPURBUDDY Foundation. All Impact Documented.</p>
        </footer>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(-3%); animation-timing-function: cubic-bezier(0.8, 0, 1, 1); }
          50% { transform: translateY(0); animation-timing-function: cubic-bezier(0, 0, 0.2, 1); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s infinite;
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(-5%); animation-timing-function: cubic-bezier(0.8, 0, 1, 1); }
          50% { transform: translateY(0); animation-timing-function: cubic-bezier(0, 0, 0.2, 1); }
        }
        .animate-bounce {
          animation: bounce 2s infinite;
        }
      ` }} />
    </div>
  );
};

export default App;
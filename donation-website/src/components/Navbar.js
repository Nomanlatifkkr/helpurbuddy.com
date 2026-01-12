'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import toast from 'react-hot-toast';

// Import components
import { DonationModal } from './DonateModal';
import LoginModal from './LoginModal';
import { CAUSES_DETAILED, getNavCategories } from '../data/causesData';

// Import ONLY Auth API
import { authAPI, authUtils } from '../lib/api/api';
import logo from '../images/Logo.png';

// SVG Icon Components
const HeartIcon = ({ className = "w-5 h-5", fill = "none", strokeWidth = 2 }) => (
  <svg className={className} fill={fill} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={strokeWidth} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

const MenuIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const CloseIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const UserIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const LoginIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
  </svg>
);

const LogoutIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

const HomeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const CampaignIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
  </svg>
);

const VolunteerIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-1.205a21.97 21.97 0 00-2.35-.649M11 3a4 4 0 100 8m-8 11a9 9 0 0115.06-3.98" />
  </svg>
);

// Contact Icons
const WhatsAppIcon = () => (
  <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-5.46-4.45-9.91-9.91-9.91zm5.26 13.91c-.33.93-.75 1.41-1.24 1.41-.43 0-.69-.27-1.08-.56-.6-.37-1.2-.81-2.07-.81-.87 0-1.38.44-1.99.93-.6.49-1.13 1.11-2.05 1.11-.92 0-1.39-.44-1.85-1.06-.37-.49-.64-1.07-.86-1.66-.24-.68-.43-1.31-.43-1.97 0-1.03.5-2.06 1.35-2.77.87-.73 2.02-1.13 3.12-1.13 1.1 0 1.84.41 2.44.77.6.36.99.6 1.33.6.33 0 .86-.35 1.26-1.02.39-.67.64-1.27.64-1.85 0-.56-.24-1.04-.67-1.38-.43-.34-1.01-.51-1.76-.51-.75 0-1.37.18-1.96.54-.59.36-1.13.9-1.96.9-.83 0-1.35-.35-1.83-.78-.49-.43-.94-1.04-1.36-1.69-.42-.65-.76-1.31-1.04-1.98-.28-.67-.42-1.34-.42-2.01 0-1.73 1.15-3.27 3.04-3.27 1.89 0 3.04 1.54 3.04 3.27 0 .67-.14 1.34-.42 2.01-.28.67-.62 1.33-1.04 1.98-.42.65-.87 1.26-1.36 1.69-.49.43-1 .78-1.83.78-.83 0-1.37-.54-1.96-.9-.59-.36-1.21-.54-1.96-.54-.75 0-1.33.17-1.76.51-.43.34-.67.82-.67 1.38 0 .58.25 1.18.64 1.85.39.67.93 1.02 1.26 1.02.33 0 .73-.24 1.33-.6.6-.36 1.34-.77 2.44-.77 1.1 0 2.25.4 3.12 1.13.85.71 1.35 1.74 1.35 2.77 0 .66-.19 1.29-.43 1.97-.22.59-.49 1.17-.86 1.66-.46.62-.93 1.06-1.85 1.06z"/>
  </svg>
);

const PhoneIcon = () => (
  <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
);

const EmailIcon = () => (
  <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const MissionIcon = () => (
  <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);

const TeamIcon = () => (
  <svg className="w-5 h-5 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-1.205a21.97 21.97 0 00-2.35-.649M11 3a4 4 0 100 8m-8 11a9 9 0 0115.06-3.98" />
  </svg>
);

const EducationIcon = () => (
  <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
  </svg>
);

const HealthcareIcon = () => (
  <svg className="w-5 h-5 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const OrphanageIcon = () => (
  <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
  </svg>
);

// Navigation Data
const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { 
    label: 'Causes', 
    href: '/causes',
    hasSubmenu: true,
    subCategories: getNavCategories()
  },
  { label: 'Blog', href: '/blog' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' }
];

// Mobile specific sections - Non-collapsible with icons
const MOBILE_SECTIONS = [
  {
    title: 'ABOUT ELPURBUDDY',
    icon: <MissionIcon />,
    items: [
      { label: 'Our Mission', href: '/blog', icon: <MissionIcon /> },
      { label: 'Our Team', href: '/about', icon: <TeamIcon /> },
      { label: 'Volunteer', href: '/volunteer', icon: <VolunteerIcon /> }
    ]
  },
  {
    title: 'PROGRAMS',
    icon: <EducationIcon />,
    items: [
      { label: 'Education', href: '/causes/child-education', icon: <EducationIcon /> },
      { label: 'Healthcare', href: '/causes/healthcare-support', icon: <HealthcareIcon /> },
      { label: 'Orphanage', href: '/causes/orphanage-support', icon: <OrphanageIcon /> }
    ]
  },
  {
    title: 'CONTACT',
    icon: <PhoneIcon />,
    items: [
      { label: 'WhatsApp: +91 70472 47316', href: 'https://wa.me/+917047247316', external: true, icon: <WhatsAppIcon /> },
      { label: 'Call: +91 70472 47316', href: 'tel:+917047247316', external: true, icon: <PhoneIcon /> },
      { label: 'Email: helpurbuddy@gmail.com', href: 'mailto:helpurbuddy@gmail.com', external: true, icon: <EmailIcon /> }
    ]
  }
];

// Bottom Navigation Component
const BottomNav = () => {
  const pathname = usePathname();
  
  const bottomNavItems = [
    { label: 'Home', href: '/', icon: <HomeIcon />, active: pathname === '/' },
    { label: 'Campaigns', href: '/causes', icon: <CampaignIcon />, active: pathname.startsWith('/causes') },
    { label: 'Donate', href: '#', icon: <HeartIcon className="w-6 h-6" />, isDonate: true },
    { label: 'Volunteer', href: '/volunteer', icon: <VolunteerIcon />, active: pathname === '/volunteer' },
    { label: 'Profile', href: '/profile', icon: <UserIcon />, active: pathname === '/profile' }
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-2 flex justify-between items-center z-[100] h-[72px] shadow-[0_-8px_25px_rgba(0,0,0,0.06)] w-full">
      {bottomNavItems.map((item, index) => (
        item.isDonate ? (
          <button
            key={index}
            onClick={(e) => {
              e.preventDefault();
              // Donate action handled by parent
            }}
            className="relative -top-10 w-16 h-16 bg-[#2B7FFF] rounded-full flex items-center justify-center shadow-[0_10px_25px_rgba(43,127,255,0.4)] border-4 border-white transition-transform active:scale-90"
          >
            {item.icon}
          </button>
        ) : (
          <Link
            key={index}
            href={item.href}
            className={`flex flex-col items-center justify-center gap-1 ${item.active ? 'text-[#2B7FFF]' : 'text-gray-400'}`}
          >
            {item.icon}
            <span className="text-[11px] font-bold">{item.label}</span>
          </Link>
        )
      ))}
    </div>
  );
};

// Mobile Drawer Component - Non-collapsible tabs
const MobileDrawer = ({ isOpen, onClose, onDonateClick, onLoginClick, user, onLogout }) => {
  const [expandedCategory, setExpandedCategory] = useState(null);

  const toggleCategory = (categoryId) => {
    if (expandedCategory === categoryId) {
      setExpandedCategory(null);
    } else {
      setExpandedCategory(categoryId);
    }
  };

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/60 z-[110] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <div className={`fixed top-0 right-0 h-full w-[280px] bg-white z-[120] shadow-2xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'} overflow-y-auto`}>
        <div className="p-4 flex justify-between items-center border-b sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="relative w-20 h-10">
              
            </div>
            
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-red-500 bg-gray-50 rounded-full">
            <CloseIcon />
          </button>
        </div>
        
        <div className="p-4 space-y-6">
          {/* User Profile Section */}
          {user ? (
            <div className="mb-6 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">{user.name?.charAt(0) || 'U'}</span>
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">{user.name || 'User'}</h3>
                  <p className="text-xs text-gray-600">{user.email}</p>
                </div>
              </div>
            </div>
          ) : null}

          {/* Mobile Navigation Links - Non-collapsible */}
          <div className="space-y-6">
            {/* About ELPURBUDDY Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 bg-gradient-to-r from-orange-500 to-red-500 rounded flex items-center justify-center">
                  <MissionIcon className="w-4 h-4 text-white" />
                </div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">ABOUT ELPURBUDDY</span>
              </div>
              <ul className="space-y-2">
                {MOBILE_SECTIONS[0].items.map((item, index) => (
                  <li key={index}>
                    <Link 
                      href={item.href}
                      onClick={onClose}
                      className="flex items-center gap-3 p-3 text-gray-700 hover:text-orange-600 rounded-lg hover:bg-gray-50 w-full border border-gray-100"
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Programs Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 bg-gradient-to-r from-yellow-500 to-orange-500 rounded flex items-center justify-center">
                  <EducationIcon className="w-4 h-4 text-white" />
                </div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">PROGRAMS</span>
              </div>
              <ul className="space-y-2">
                {MOBILE_SECTIONS[1].items.map((item, index) => (
                  <li key={index}>
                    <Link 
                      href={item.href}
                      onClick={onClose}
                      className="flex items-center gap-3 p-3 text-gray-700 hover:text-orange-600 rounded-lg hover:bg-gray-50 w-full border border-gray-100"
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Section with updated details */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-cyan-500 rounded flex items-center justify-center">
                  <PhoneIcon className="w-4 h-4 text-white" />
                </div>
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">CONTACT</span>
              </div>
              <ul className="space-y-2">
                {MOBILE_SECTIONS[2].items.map((item, index) => (
                  <li key={index}>
                    <a 
                      href={item.href}
                      target={item.external ? "_blank" : "_self"}
                      rel={item.external ? "noopener noreferrer" : ""}
                      onClick={onClose}
                      className="flex items-center gap-3 p-3 text-gray-700 hover:text-orange-600 rounded-lg hover:bg-gray-50 w-full border border-gray-100"
                    >
                      {item.icon}
                      <span className="text-sm font-medium">{item.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Profile & Auth Section */}
          <div className="pt-4 border-t border-gray-100">
            {user ? (
              <>
                <div className="mb-4">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">PROFILE</span>
                  <div className="space-y-2">
                    <Link
                      href="/profile"
                      onClick={onClose}
                      className="flex items-center gap-3 p-3 text-gray-700 hover:text-orange-600 rounded-lg hover:bg-gray-50 w-full border border-gray-100"
                    >
                      <UserIcon className="w-5 h-5" />
                      <span>{user.name || 'My Profile'}</span>
                    </Link>
                    <button
                      onClick={() => {
                        onLogout();
                        onClose();
                      }}
                      className="w-full text-left p-3 text-red-600 hover:text-red-700 rounded-lg hover:bg-red-50 flex items-center gap-3 border border-red-100"
                    >
                      <LogoutIcon className="w-5 h-5" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </>
            ) : null}

            {/* Action Buttons */}
            <div className="space-y-3">
              <button 
                onClick={() => {
                  onDonateClick();
                  onClose();
                }}
                className="w-full bg-[#2B7FFF] text-white py-3 rounded-lg flex items-center justify-center gap-2 font-bold shadow-md text-sm"
              >
                <HeartIcon className="w-4 h-4" fill="currentColor" strokeWidth={0} /> 
                Donate Now
              </button>
              
              {!user && (
                <button 
                  onClick={() => {
                    onLoginClick();
                    onClose();
                  }}
                  className="w-full border border-[#2B7FFF] text-[#2B7FFF] py-3 rounded-lg flex items-center justify-center gap-2 font-bold text-sm"
                >
                  <LoginIcon /> 
                  Login / Signup
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// Main Navbar Component - UPDATED VERSION
const Navbar = () => {
  const pathname = usePathname();
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check authentication status on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // Check localStorage first
      const token = authUtils.getToken();
      if (token) {
        // Verify token with backend
        const response = await authAPI.getCurrentUser();
        if (response.success) {
          setUser(response.user);
          authUtils.updateUser(response.user);
        } else {
          // Token invalid, clear auth
          authUtils.clearAuth();
        }
      }
    } catch (error) {
      console.error('Auth check error:', error);
      // Clear auth on error
      authUtils.clearAuth();
    } finally {
      setLoading(false);
    }
  };

  // Handle login success
  const handleLoginSuccess = async () => {
    try {
      // Refresh user data after login
      const response = await authAPI.getCurrentUser();
      if (response.success) {
        setUser(response.user);
        toast.success('Login successful!');
      }
    } catch (error) {
      console.error('Failed to fetch user after login:', error);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      authUtils.logout();
      setUser(null);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed');
    }
  };

  // Modal handlers
  const openLoginModal = () => setIsLoginModalOpen(true);
  const closeLoginModal = () => setIsLoginModalOpen(false);
  const openDonationModal = () => setIsDonationModalOpen(true);
  const closeDonationModal = () => setIsDonationModalOpen(false);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 w-full bg-white z-[90] border-b border-gray-100 shadow-sm h-16 flex items-center">
        <div className="max-w-[1200px] mx-auto px-4 w-full flex items-center justify-between h-full relative">
          
          {/* Logo Section */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-3">
              <div className="relative w-70 h-45 mr-3.5">
                <Image
                  src={logo}
                  alt="ELPURBUDDY Foundation Logo"
                  width={220}
                  height={220}
                  className="object-contain"
                  priority
                />
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6 h-full">
            {NAV_ITEMS.map((item, idx) => (
              <div 
                key={`nav-${idx}`} 
                className="group h-full flex items-center static" 
                onMouseEnter={() => setHoveredItem(idx)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <Link 
                  href={item.href} 
                  className={`text-sm font-semibold ${pathname === item.href ? 'text-[#FF4D00]' : 'text-gray-800 hover:text-[#FF4D00]'} transition-colors py-8 flex items-center gap-1 ${item.hasSubmenu ? 'cursor-default' : ''}`}
                >
                  {item.label}
                  {item.hasSubmenu && (
                    <svg 
                      className={`w-3 h-3 transition-transform ${hoveredItem === idx ? 'rotate-180 text-[#FF4D00]' : ''}`} 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                    </svg>
                  )}
                </Link>
                
                {item.hasSubmenu && hoveredItem === idx && (
                  <div className="absolute left-0 right-0 top-full bg-white shadow-lg border-t border-gray-100 z-[100] w-full p-8 text-left">
                    <div className="max-w-[1200px] mx-auto grid grid-cols-6 gap-6">
                      {item.subCategories.map((category, catIdx) => (
                        <div key={`cat-${catIdx}`} className="flex flex-col">
                          <Link 
                            href={`/causes/${category.slug}`}
                            className="font-bold text-[#FF4D00] mb-4 text-sm hover:text-orange-600"
                          >
                            {category.title}
                          </Link>
                          <ul className="space-y-2">
                            {category.items.slice(0, 4).map((subItem, itemIdx) => (
                              <li key={`item-${catIdx}-${itemIdx}`}>
                                <Link 
                                  href={`/causes/${category.slug}/${subItem.slug}`}
                                  className="text-xs font-medium text-gray-500 hover:text-orange-600 block py-0.5"
                                >
                                  {subItem.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-6 pt-6 border-t border-gray-100 text-center">
                      <Link 
                        href="/causes" 
                        className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded font-semibold text-sm"
                      >
                        <HeartIcon className="w-4 h-4" fill="currentColor" strokeWidth={0} />
                        View All Causes
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-4 h-full">
            {/* Donate Button - Hidden on mobile, visible on desktop */}
            <button 
              onClick={openDonationModal}
              className="hidden md:flex bg-[#FF4D00] hover:bg-[#E64500] text-white px-4 py-2 rounded font-bold text-xs shadow-md items-center gap-2"
            >
              <span>Donate</span>
              <HeartIcon className="w-4 h-4 text-white" fill="currentColor" strokeWidth={0} />
            </button>

            {/* Auth Section */}
            <div className="hidden xl:flex items-center gap-4 border-l border-gray-200 pl-4 h-8">
              {loading ? (
                <div className="w-6 h-6 border-2 border-gray-300 border-t-[#FF4D00] rounded-full animate-spin"></div>
              ) : user ? (
                <div className="flex items-center gap-3">
                  <Link href="/profile" className="flex items-center gap-2 text-xs font-semibold text-gray-700 hover:text-[#FF4D00]">
                    <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">{user.name?.charAt(0) || 'U'}</span>
                    </div>
                    <span>{user.name?.split(' ')[0] || 'Profile'}</span>
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-red-500"
                    title="Logout"
                  >
                    <LogoutIcon className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button 
                    onClick={openLoginModal}
                    className="flex items-center gap-1 text-xs font-semibold text-gray-700 hover:text-[#FF4D00]"
                  >
                    <LoginIcon className="w-4 h-4" />
                    <span>Login</span>
                  </button>
                  <span className="text-gray-300">|</span>
                  <button 
                    onClick={openLoginModal}
                    className="text-xs font-semibold text-[#FF4D00] hover:text-orange-600"
                  >
                    Register
                  </button>
                </div>
              )}
            </div>

            {/* REMOVED: Utility Icons (Search and Heart) */}
            
            {/* Mobile Menu Trigger */}
            <button 
              className="lg:hidden p-1 text-gray-700 hover:bg-gray-100 rounded"
              onClick={() => setDrawerOpen(true)}
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <MobileDrawer 
        isOpen={isDrawerOpen} 
        onClose={() => setDrawerOpen(false)} 
        onDonateClick={openDonationModal}
        onLoginClick={openLoginModal}
        user={user}
        onLogout={handleLogout}
      />
      
      {/* Login Modal */}
      <LoginModal 
        isOpen={isLoginModalOpen}
        onClose={closeLoginModal}
        onLoginSuccess={handleLoginSuccess}
      />
      
      {/* Donation Modal */}
      <DonationModal 
        isOpen={isDonationModalOpen} 
        onClose={closeDonationModal} 
      />
      
      {/* Bottom Navigation */}
      <BottomNav />

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      ` }} />
    </>
  );
};

export default Navbar;
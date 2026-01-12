'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { settingsAPI } from '../lib/api/settingsAPI';
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  Linkedin, 
  Youtube,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';
import footerLogo from '../images/footerLogo.png';

const Footer = () => {
  const [socialLinks, setSocialLinks] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSocialLinks();
  }, []);

  const fetchSocialLinks = async () => {
    try {
      console.log('🔄 Fetching social links from API...');
      const response = await settingsAPI.getSocialLinks();
      
      if (response.success) {
        setSocialLinks(response.data);
        console.log('✅ Social links set:', response.data);
      } else {
        console.warn('⚠️ Using default social links');
        setSocialLinks({
          facebook: 'https://facebook.com',
          twitter: 'https://twitter.com',
          instagram: 'https://instagram.com',
          linkedin: 'https://linkedin.com',
          youtube: 'https://youtube.com'
        });
      }
    } catch (error) {
      console.error('❌ Error fetching social links:', error);
      setSocialLinks({
        facebook: 'https://facebook.com',
        twitter: 'https://twitter.com',
        instagram: 'https://instagram.com',
        linkedin: 'https://linkedin.com',
        youtube: 'https://youtube.com'
      });
    } finally {
      setLoading(false);
    }
  };

  // Social media icons configuration with Lucide icons
  const socialIcons = {
    facebook: {
      icon: <Facebook className="w-5 h-5 text-[#1877F2]" />,
      name: 'Facebook'
    },
    twitter: {
      icon: <Twitter className="w-5 h-5 text-black" />,
      name: 'Twitter/X'
    },
    instagram: {
      icon: <Instagram className="w-5 h-5 text-[#E4405F]" />,
      name: 'Instagram'
    },
    linkedin: {
      icon: <Linkedin className="w-5 h-5 text-[#0A66C2]" />,
      name: 'LinkedIn'
    },
    youtube: {
      icon: <Youtube className="w-5 h-5 text-[#FF0000]" />,
      name: 'YouTube'
    }
  };

  // Only show social icons that have URLs (not empty strings)
  const activeSocialLinks = Object.entries(socialLinks)
    .filter(([key, url]) => url && url.trim() !== '')
    .map(([key, url]) => ({
      key,
      url,
      icon: socialIcons[key]?.icon,
      name: socialIcons[key]?.name
    }));

  console.log('📊 Active social links:', activeSocialLinks);

  if (loading) {
    return (
      <footer className="bg-[#FAF9F6] pt-16 pb-8 border-t border-gray-100">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="text-center py-8">
            <p className="text-gray-500">Loading social links...</p>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-[#FAF9F6] pt-16 pb-8 border-t border-gray-100">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">

          {/* Logo & Contact */}
          <div className="space-y-6">
            <div className="flex items-center">
              <Link href="/" className="block">
                <div className="relative w-48 h-auto">
                  <Image
                    src={footerLogo}
                    alt="ELPURBUDDY Foundation Logo"
                    width={142}
                    height={60}
                    className="w-full h-auto object-contain mt-[-20]"
                    priority={false}
                  />
                </div>
              
              </Link>
            </div>

            <div className="space-y-8">
              {/* ELPURBUDDY Foundation Contact */}
              <div className="space-y-4 text-[#444] text-sm leading-relaxed">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                  <span>
                    Main Gate, Durgapur, West Bengal, 713203, India
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <Link
                    href="mailto:helpurbuddy@gmail.com"
                    className="hover:text-orange-500 transition-colors"
                  >
                    helpurbuddy@gmail.com
                  </Link>
                </div>

                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-500" />
                  <Link
                    href="tel:+917047247316"
                    className="hover:text-orange-500 transition-colors"
                  >
                    +91 70472 47316
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Our Support */}
          <div>
            <h3 className="text-xl font-bold mb-6 text-[#333]">Our Support</h3>
            <ul className="space-y-3 text-sm text-[#555]">
              <li><Link href="/support" className="hover:text-orange-500 transition-colors">Support</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-orange-500 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/refund-policy" className="hover:text-orange-500 transition-colors">Refund Policy</Link></li>
              <li><Link href="/terms-conditions" className="hover:text-orange-500 transition-colors">Terms & Conditions</Link></li>
              <li><Link href="/report-bugs" className="hover:text-orange-500 transition-colors">Report Bugs</Link></li>
              <li><Link href="/contact" className="hover:text-orange-500 transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xl font-bold mb-6 text-[#333]">Quick Links</h3>
            <ul className="space-y-3 text-sm text-[#555]">
              <li><Link href="/about" className="hover:text-orange-500 transition-colors">About Us</Link></li>
              <li><Link href="/causes/feed-homeless" className="hover:text-orange-500 transition-colors">Feed a Homeless Person</Link></li>
              <li><Link href="/causes/egg-milk" className="hover:text-orange-500 transition-colors">Give Egg & Milk</Link></li>
              <li><Link href="/causes" className="hover:text-orange-500 transition-colors">All Causes</Link></li>
              <li><Link href="/volunteer" className="hover:text-orange-500 transition-colors">Volunteer</Link></li>
            </ul>
          </div>

          {/* Social Links */}
          <div>
            <h3 className="text-xl font-bold mb-6 text-[#333]">Connect With us</h3>
            {activeSocialLinks.length > 0 ? (
              <div className="flex space-x-5 flex-wrap gap-3">
                {activeSocialLinks.map(({ key, url, icon, name }) => (
                  <Link
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-white shadow-sm border border-gray-100 hover:scale-110 transition-transform hover:shadow-md"
                    title={name}
                    aria-label={`Follow us on ${name}`}
                  >
                    {icon}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No social links configured</p>
            )}
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-16 pt-8 border-t border-gray-200 text-center md:text-left flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
          <p>
            © {new Date().getFullYear()} <span className="text-[#00AEEF] font-semibold">ELPURBUDDY Foundation</span> All Rights Reserved.
          </p>
          <p className="mt-2 md:mt-0">
            In partnership with <span className="text-[#00AEEF] font-semibold">HelpUrBuddy Foundation</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
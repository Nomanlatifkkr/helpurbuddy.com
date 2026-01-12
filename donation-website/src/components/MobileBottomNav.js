'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Home, 
  Heart, 
  HandHeart, 
  User, 
  Menu 
} from 'lucide-react';

const MobileBottomNav = () => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex justify-around items-center h-16 px-4">
        
        {/* Home */}
        <Link 
          href="/" 
          className="flex flex-col items-center justify-center space-y-1 text-gray-600 hover:text-orange-500 transition-colors"
        >
          <Home size={22} />
          <span className="text-xs font-medium">Home</span>
        </Link>

        {/* Causes */}
        <Link 
          href="/causes" 
          className="flex flex-col items-center justify-center space-y-1 text-gray-600 hover:text-orange-500 transition-colors"
        >
          <Heart size={22} />
          <span className="text-xs font-medium">Causes</span>
        </Link>

        {/* Donate */}
        <Link 
          href="/donate" 
          className="flex items-center justify-center -mt-6"
        >
          <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow">
            <HandHeart size={28} className="text-white" />
          </div>
        </Link>

        {/* Volunteer */}
        <Link 
          href="/volunteer" 
          className="flex flex-col items-center justify-center space-y-1 text-gray-600 hover:text-orange-500 transition-colors"
        >
          <User size={22} />
          <span className="text-xs font-medium">Volunteer</span>
        </Link>

        {/* Menu */}
        <button 
          className="flex flex-col items-center justify-center space-y-1 text-gray-600 hover:text-orange-500 transition-colors"
          onClick={() => {/* Add your menu toggle logic here */}}
        >
          <Menu size={22} />
          <span className="text-xs font-medium">Menu</span>
        </button>

      </div>
    </nav>
  );
};

export default MobileBottomNav;
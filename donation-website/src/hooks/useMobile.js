'use client';

import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook to detect if the viewport is mobile size with debouncing
 * @param {number} breakpoint - The breakpoint in pixels (default: 768px)
 * @param {number} debounceDelay - Delay in ms for debouncing resize events (default: 100)
 * @returns {object} - Returns { isMobile: boolean, width: number }
 */
const useMobile = (breakpoint = 768, debounceDelay = 100) => {
  const [isMobile, setIsMobile] = useState(false);
  const [windowWidth, setWindowWidth] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  // Debounced resize handler
  const handleResize = useCallback(() => {
    if (typeof window !== 'undefined') {
      setWindowWidth(window.innerWidth);
      setIsMobile(window.innerWidth < breakpoint);
    }
  }, [breakpoint]);

  useEffect(() => {
    setIsMounted(true);
    
    // Set initial values
    if (typeof window !== 'undefined') {
      setWindowWidth(window.innerWidth);
      setIsMobile(window.innerWidth < breakpoint);
    }

    // Debounce function
    let timeoutId;
    const debouncedHandleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleResize, debounceDelay);
    };

    // Add event listener
    window.addEventListener('resize', debouncedHandleResize);
    
    // Cleanup
    return () => {
      window.removeEventListener('resize', debouncedHandleResize);
      clearTimeout(timeoutId);
    };
  }, [breakpoint, debounceDelay, handleResize]);

  // Return default values during SSR to avoid hydration mismatch
  if (!isMounted) {
    return { isMobile: false, width: 0 };
  }
  
  return { isMobile, width: windowWidth };
};

export default useMobile;
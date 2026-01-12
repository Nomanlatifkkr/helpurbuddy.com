'use client';

import Navbar from "./Navbar";
import Footer from "./Footer";
import useMobile from "../hooks/useMobile";

export default function ClientLayout({ children }) {
  const { isMobile } = useMobile(768);

  return (
    <>
    
      <Navbar />
      {children}
      {!isMobile && <Footer />}
    </>
  );
}

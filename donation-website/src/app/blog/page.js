'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

// Updated image data with simple img tags
const IMAGES = [
  { 
    id: 1, 
    src: 'https://images.pexels.com/photos/6995212/pexels-photo-6995212.jpeg', 
    alt: 'Food Distribution', 
    cols: 2, 
    rows: 2, 
    accent: 'from-orange-100/40 to-orange-200/20' 
  },
  { 
    id: 2, 
    src: 'https://images.pexels.com/photos/4386466/pexels-photo-4386466.jpeg', 
    alt: 'Medical Camp', 
    cols: 1, 
    rows: 2, 
    accent: 'from-blue-100/30 to-blue-200/20' 
  },
  { 
    id: 3, 
    src: 'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg', 
    alt: 'Education Support', 
    cols: 1, 
    rows: 2, 
    accent: 'from-green-100/30 to-green-200/20' 
  },
  { 
    id: 4, 
    src: 'https://images.pexels.com/photos/6647031/pexels-photo-6647031.jpeg', 
    alt: 'Volunteers', 
    cols: 1, 
    rows: 2, 
    accent: 'from-yellow-100/30 to-yellow-200/20' 
  },
  { 
    id: 5, 
    src: 'https://images.pexels.com/photos/6995216/pexels-photo-6995216.jpeg', 
    alt: 'Community Event', 
    cols: 2, 
    rows: 2, 
    accent: 'from-purple-100/30 to-purple-200/20' 
  },
  { 
    id: 6, 
    src: 'https://images.pexels.com/photos/4482900/pexels-photo-4482900.jpeg', 
    alt: 'Healthcare', 
    cols: 1, 
    rows: 2, 
    accent: 'from-cyan-100/30 to-cyan-200/20' 
  }
];

function LogoCard({ item, isMobile }) {
  const style = !isMobile ? {
    gridColumn: `span ${item.cols}`,
    gridRow: `span ${item.rows}`,
  } : {};

  return (
    <div
      style={style}
      className={`
        relative overflow-hidden rounded-lg md:rounded-2xl border border-gray-100
        shadow-sm md:shadow-[0_10px_30px_rgba(2,6,23,0.06)] hover:shadow-lg
        transition-all duration-300
        bg-gradient-to-tr ${item.accent}
        ${isMobile ? 'h-64 md:h-auto mb-4' : ''}
      `}
    >
      {/* Using simple img tag */}
      <img
        src={item.src}
        alt={item.alt}
        className="w-full h-full object-cover rounded-lg md:rounded-2xl"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none rounded-lg md:rounded-2xl"></div>

      <div className="absolute left-3 bottom-3 md:left-4 md:bottom-4">
        <div className="bg-white/90 text-xs md:text-sm font-medium text-black px-3 py-1 rounded-full shadow-sm">
          {item.alt}
        </div>
      </div>
    </div>
  );
}

export default function BlogPageMosaic() {
  const router = useRouter();
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className="min-h-screen bg-[#fdfbf6] pt-16 md:pt-20 pb-8 md:pb-12">
      <main className="max-w-[1400px] mx-auto px-4 md:px-8 lg:px-12 mt-4 md:mt-8">
        
        {/* Hero Section */}
        <section className="mb-6 md:mb-12">
          <h1 className="text-2xl md:text-4xl lg:text-[48px] font-bold text-gray-900 mb-2">
            Our Impact Stories
          </h1>
          <p className="text-sm md:text-lg text-gray-600 max-w-2xl">
            Stories from our partners and initiatives. See how your donations create lasting change.
          </p>
        </section>

        {/* Main Content Grid */}
        <section className="flex flex-col lg:flex-row gap-6 md:gap-10">
          
          {/* Image Grid - Left Side */}
          <div className="lg:w-7/12">
            {isMobile ? (
              // Mobile: Simple column layout with more spacing
              <div className="space-y-4 mb-8 md:mb-0">
                {IMAGES.map((item) => (
                  <LogoCard key={item.id} item={item} isMobile={true} />
                ))}
              </div>
            ) : (
              // Desktop: Mosaic grid
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 auto-rows-[120px]">
                {IMAGES.map((item) => (
                  <LogoCard key={item.id} item={item} isMobile={false} />
                ))}
              </div>
            )}
          </div>

          {/* Content Sidebar - Right Side */}
          <div className="lg:w-5/12 mb-10 md:mb-0">
            <div className="bg-white rounded-xl md:rounded-2xl p-4 md:p-6 border border-gray-200 shadow-sm lg:sticky lg:top-24">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">
                Featured Partnership
              </h2>
              <h3 className="text-lg md:text-xl font-bold text-blue-600 mb-4">
                Hyundai Glovis India
              </h3>

              <div className="text-sm md:text-base text-gray-700 leading-relaxed space-y-3 md:space-y-4">
                <p>
                  During COVID-19, we provided medical equipment worth ₹50L+ with Hyundai Glovis India to 3 government healthcare units.
                </p>

                <p>
                  This partnership helped protect vulnerable communities with PPE, oxygen, and essential medicines.
                </p>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 py-3 border-y border-gray-100 mb-3">
                  <div className="text-center">
                    <div className="text-lg md:text-xl font-bold text-blue-600">₹50L+</div>
                    <div className="text-xs text-gray-500">Medical Aid</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg md:text-xl font-bold text-green-600">15K+</div>
                    <div className="text-xs text-gray-500">Families Helped</div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2 mb-4">
                  <button
                    onClick={() => router.push('/corporate')}
                    className="bg-blue-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-blue-700 transition flex-1 text-center"
                  >
                    Learn More
                  </button>
                  <button
                    onClick={() => router.push('/donate')}
                    className="bg-orange-500 text-white px-4 py-3 rounded-lg font-medium hover:bg-orange-600 transition flex-1 text-center"
                  >
                    Donate Now
                  </button>
                </div>

                {/* Additional CTA */}
                <div className="pt-3 mt-3 border-t border-gray-100">
                  <p className="text-sm text-gray-600 mb-3">Interested in partnership?</p>
                  <button
                    onClick={() => router.push('/contact')}
                    className="w-full bg-gray-50 text-gray-800 px-4 py-3 rounded-lg font-medium hover:bg-gray-100 transition border border-gray-200 text-center mb-2"
                  >
                    Contact Us
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mobile Bottom Spacing */}
        <div className="h-8 md:h-0"></div>
      </main>
    </div>
  );
}
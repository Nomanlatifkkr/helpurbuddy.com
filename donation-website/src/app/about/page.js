'use client'
import React from 'react';
import { 
  MessageCircle,
  Users,
  MapPin,
  User,
  Building,
  Award,
  Heart,
  Shield
} from 'lucide-react';

// --- Data ---
const TEAM = [
  {
    id: '1',
    name: 'asmit panday',
    role: 'Volunteer',
    iconColor: 'bg-blue-100 text-blue-600'
  },
  {
    id: '2',
    name: 'Bishal Singh',
    role: 'Volunteer',
    iconColor: 'bg-green-100 text-green-600'
  },
  {
    id: '3',
    name: 'Parkash Bauri',
    role: 'Volunteer',
    iconColor: 'bg-purple-100 text-purple-600'
  },
  {
    id: '4',
    name: 'MD Trufik',
    role: 'Volunteer',
    iconColor: 'bg-orange-100 text-orange-600'
  }
];

const OFFICES = [
  {
    id: 'o1',
    type: 'Head Office',
    address: 'Main Gate, Durgapur, West Bengal, 713203, India',
    iconColor: 'bg-red-100 text-red-600'
  }
];

// --- Sub-components ---

const Hero = () => (
  <section className="px-6 py-12 md:px-20 md:py-20 max-w-7xl mx-auto w-full">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
      <div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-[#1a1a1a] leading-tight mb-6 mt-12">
          Together, We Can Make a Difference. Join ELPURBUDDY Foundation!
        </h1>
       
      </div>
      <div className="flex flex-col md:flex-row gap-8 md:gap-24 lg:justify-end mt-12">
        <div className="flex flex-col">
          <span className="text-4xl md:text-5xl font-bold text-[#2d2d2d]">115.94 Lakhs+</span>
          <span className="text-lg text-gray-600 font-medium mt-2">Beneficiary</span>
        </div>
        <div className="flex flex-col">
          <span className="text-4xl md:text-5xl font-bold text-[#2d2d2d]">₹43.46 Crores+</span>
          <span className="text-lg text-gray-600 font-medium mt-2">Total Donated</span>
        </div>
      </div>
    </div>
  </section>
);

const Impact = () => (
  <section className="px-6 py-12 md:px-20 max-w-7xl mx-auto w-full">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
      <div className="w-full h-full">
        <div className="rounded-3xl w-full aspect-[4/3] bg-gradient-to-br from-blue-100 to-green-100 flex items-center justify-center shadow-lg">
          <div className="text-center p-8">
            <Heart size={80} className="mx-auto text-red-500 mb-6" />
            <h3 className="text-2xl font-bold text-gray-800">Making Impact Through Service</h3>
            <p className="text-gray-600 mt-4">Visual representation of our community work</p>
          </div>
        </div>
      </div>
      <div className="space-y-8">
        <h2 className="text-4xl md:text-5xl font-bold text-[#1a1a1a] leading-tight">
          Your Impact Begins with ELPURBUDDY Foundation
        </h2>
        <div className="space-y-6 text-lg text-gray-700 leading-relaxed">
          <p>
            At ELPURBUDDY Foundation, we're committed to creating a meaningful and lasting impact that transcends the ordinary. Our passion for humanitarian aid, community empowerment, and individual dignity drives our mission.
          </p>
          <p>
            Our initiatives are carefully crafted to address immediate needs and foster sustainable development. Our platform is designed with your convenience in mind, offering secure donations and a responsive support team to assist you every step of the way.
          </p>
        </div>
      </div>
    </div>
  </section>
);

const TeamMemberCard = ({ member }) => (
  <div className="text-center group">
    <div className={`relative overflow-hidden rounded-3xl mb-6 aspect-square shadow-sm ${member.iconColor} flex items-center justify-center`}>
      <div className="relative z-10">
        <User size={80} className="opacity-80" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-br from-transparent to-white/20"></div>
    </div>
    <h4 className="text-2xl font-bold text-[#1a1a1a] capitalize">{member.name.toLowerCase()}</h4>
    <p className="text-gray-500 font-bold uppercase text-xs mt-1 tracking-widest">{member.role}</p>
  </div>
);

const OfficeCard = ({ office }) => (
  <div className="relative overflow-hidden rounded-3xl flex flex-col h-[300px] group shadow-md bg-white border border-gray-200">
    <div className="flex-grow p-8 flex flex-col items-center justify-center">
      <div className={`w-24 h-24 rounded-full ${office.iconColor} flex items-center justify-center mb-6`}>
        <Building size={48} />
      </div>
      <h5 className="text-xl font-extrabold text-gray-800 uppercase text-center">{office.type}</h5>
    </div>
    <div className="bg-gradient-to-r from-blue-50 to-gray-50 p-6 border-t border-gray-100">
      <div className="flex items-start gap-3">
        <MapPin size={20} className="text-red-500 mt-1 flex-shrink-0" />
        <p className="text-gray-700 font-medium text-left">{office.address}</p>
      </div>
    </div>
  </div>
);

const TeamSection = () => (
  <section className="px-6 py-20 md:px-20 max-w-7xl mx-auto w-full">
    <div className="mb-14">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
          <Users size={24} className="text-blue-600" />
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-[#1a1a1a] max-w-4xl leading-snug">
          Meet our team of Volunteers, Field Workers, and Technology Professionals
        </h2>
      </div>
      <p className="text-lg text-gray-700 mb-8 max-w-5xl leading-relaxed">
        Join ELPURBUDDY FOUNDATION to help provide meals, essential items, educational support, medical aid, blankets for the needy, and tree planting events. Together, we can make a lasting impact on our community!
      </p>
    </div>
    
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
      {TEAM.map((member) => (
        <TeamMemberCard key={member.id} member={member} />
      ))}
    </div>
    
    <div className="mt-20">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
          <MapPin size={24} className="text-red-600" />
        </div>
        <h3 className="text-3xl font-bold text-[#1a1a1a]">Our Office Location</h3>
      </div>
      <div className="flex justify-center">
        <div className="w-full max-w-2xl">
          {OFFICES.map((office) => <OfficeCard key={office.id} office={office} />)}
        </div>
      </div>
    </div>
  </section>
);

const ReportsSection = () => (
  <section className="px-6 py-20 md:px-20 max-w-7xl mx-auto w-full border-t border-gray-100">
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
          <Award size={24} className="text-green-600" />
        </div>
        <div>
          <h2 className="text-4xl font-black text-[#1a1a1a]">Annual Reports</h2>
          <h3 className="text-3xl font-bold text-[#007bff]">Transparency that Builds Trust</h3>
        </div>
      </div>
      <p className="text-xl text-gray-600 leading-relaxed">
        Explore ELPURBUDDY Foundation's Annual Reports to see the impact we've created together. Our reports provide a detailed overview of our financials, initiatives, and the lives we've touched throughout the year. Download the report to witness how every contribution drives real change.
      </p>
    </div>
  </section>
);

const ValuesSection = () => (
  <section className="px-6 py-20 md:px-20 max-w-7xl mx-auto w-full border-t border-gray-100">
    <div className="max-w-6xl mx-auto">
      <h2 className="text-4xl font-bold text-[#1a1a1a] mb-12 text-center">Our Core Values</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-6">
            <Heart size={32} className="text-red-500" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Compassion</h3>
          <p className="text-gray-600">We approach every initiative with empathy and care for those we serve.</p>
        </div>
        
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-6">
            <Shield size={32} className="text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Integrity</h3>
          <p className="text-gray-600">Transparency and honesty guide all our actions and decisions.</p>
        </div>
        
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center mb-6">
            <Users size={32} className="text-purple-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Community</h3>
          <p className="text-gray-600">We believe in the power of collective action and community building.</p>
        </div>
      </div>
    </div>
  </section>
);

// --- Main Page Component ---

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col antialiased bg-[#fdfbf6]">
      <main className="flex-grow">
        <Hero />
        <Impact />
        <TeamSection />
        <ValuesSection />
        <ReportsSection />
      </main>
      
    </div>
  );
}
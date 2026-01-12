'use client'
import { MessageCircle, Mail, Instagram, Phone, ExternalLink } from 'lucide-react';

const SupportSection = () => {
  const supportOptions = [
    {
      title: 'Chat with us on WhatsApp',
      contact: '919790927575',
      icon: <MessageCircle className="w-5 h-5" />,
      color: 'bg-green-50 text-green-700',
      action: 'https://wa.me/919790927575',
      type: 'whatsapp'
    },
    {
      title: 'Send us an Email',
      contact: 'founder@ELPURBUDDY.org',
      icon: <Mail className="w-5 h-5" />,
      color: 'bg-blue-50 text-blue-700',
      action: 'mailto:founder@ELPURBUDDY.org',
      type: 'email'
    },
    {
      title: 'Send Us A DM On Instagram',
      contact: '@ELPURBUDDYfoundation',
      icon: <Instagram className="w-5 h-5" />,
      color: 'bg-pink-50 text-pink-700',
      action: 'https://instagram.com/ELPURBUDDYfoundation',
      type: 'instagram'
    },
    {
      title: 'Get on call with us',
      contact: '+91080 69169691',
      icon: <Phone className="w-5 h-5" />,
      color: 'bg-purple-50 text-purple-700',
      action: 'tel:+9108069169691',
      type: 'phone'
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
      <h2 className="text-lg font-bold text-gray-800 mb-6">Support</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {supportOptions.map((option, index) => (
          <a
            key={index}
            href={option.action}
            target={option.type !== 'phone' && option.type !== 'email' ? '_blank' : '_self'}
            rel="noopener noreferrer"
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all hover:border-orange-300"
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${option.color}`}>
                {option.icon}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-800 mb-1">{option.title}</h3>
                <p className="text-gray-600 text-sm">{option.contact}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-400" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

export default SupportSection;
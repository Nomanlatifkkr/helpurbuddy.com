'use client'
import { LogOut, Settings, Bug, Heart, Shield, Bell } from 'lucide-react';

const ProfileActions = ({ onLogout }) => {
  const actions = [
    {
      label: 'Edit Profile',
      icon: <Settings className="w-5 h-5" />,
      color: 'text-gray-700',
      onClick: () => console.log('Edit profile')
    },
    {
      label: 'Logout',
      icon: <LogOut className="w-5 h-5" />,
      color: 'text-red-600',
      onClick: onLogout
    },
    {
      label: 'Report Bugs',
      icon: <Bug className="w-5 h-5" />,
      color: 'text-gray-700',
      onClick: () => console.log('Report bugs')
    },
    {
      label: 'Privacy Settings',
      icon: <Shield className="w-5 h-5" />,
      color: 'text-blue-600',
      onClick: () => console.log('Privacy settings')
    },
    {
      label: 'Notification Preferences',
      icon: <Bell className="w-5 h-5" />,
      color: 'text-purple-600',
      onClick: () => console.log('Notifications')
    },
    {
      label: 'Become a Volunteer',
      icon: <Heart className="w-5 h-5" />,
      color: 'text-orange-600',
      onClick: () => console.log('Volunteer')
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h2 className="text-lg font-bold text-gray-800 mb-6">Account Actions</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={action.onClick}
            className={`flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors ${action.color}`}
          >
            {action.icon}
            <span className="font-medium">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProfileActions;
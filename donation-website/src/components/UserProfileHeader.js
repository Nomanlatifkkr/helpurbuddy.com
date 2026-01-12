'use client'
import { Mail, Calendar, Edit2 } from 'lucide-react';
import { useState } from 'react';

const UserProfileHeader = ({ user, onEdit }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email
  });

  const handleSave = () => {
    onEdit(formData);
    setIsEditing(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
          <span className="text-white text-2xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </span>
        </div>

        {/* User Info */}
        <div className="flex-1">
          {isEditing ? (
            <div className="space-y-3">
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="text-xl font-bold border-b border-gray-300 focus:border-orange-500 outline-none w-full"
              />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="text-gray-600 border-b border-gray-300 focus:border-orange-500 outline-none w-full"
              />
              <div className="flex gap-2">
                <button 
                  onClick={handleSave}
                  className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                  Save
                </button>
                <button 
                  onClick={() => setIsEditing(false)}
                  className="border border-gray-300 px-4 py-2 rounded-lg text-sm font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-2">
                <h1 className="text-xl font-bold text-gray-800">{user.name}</h1>
                <button 
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-1 text-orange-600 hover:text-orange-700 text-sm"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
              </div>
              
              <div className="flex items-center gap-3 text-gray-600 mb-2">
                <div className="flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  <span className="text-sm">{user.email}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-1 text-gray-500 text-xs">
                <Calendar className="w-3 h-3" />
                <span>Member since {user.joinDate}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfileHeader;
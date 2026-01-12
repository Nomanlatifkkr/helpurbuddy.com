'use client'
import { CheckCircle, Clock, XCircle, ExternalLink, Download } from 'lucide-react';

const RecentDonations = ({ donations }) => {
  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'failed': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-gray-800">Recent Donation Status</h2>
        <button className="text-sm text-orange-600 hover:text-orange-700 font-medium">
          View All
        </button>
      </div>

      {donations.length === 0 ? (
        <div className="text-center py-10">
          <div className="text-gray-400 text-6xl mb-4">📋</div>
          <h3 className="text-lg font-bold text-gray-700 mb-2">No recent donations found</h3>
          <p className="text-gray-500 mb-6">Make your first donation to see them here</p>
          <button className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-lg font-bold">
            Make Your First Donation
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {donations.map((donation, index) => (
            <div 
              key={index} 
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  {getStatusIcon(donation.status)}
                  <div>
                    <h4 className="font-bold text-gray-800">{donation.cause}</h4>
                    <p className="text-sm text-gray-500">ID: {donation.id}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-green-600">₹{donation.amount}</div>
                  <div className="text-xs text-gray-500">{donation.date}</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className={`text-xs font-medium px-3 py-1 rounded-full ${getStatusColor(donation.status)}`}>
                    {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
                  </span>
                  <span className="text-sm text-gray-600">
                    Impact: {donation.impact}
                  </span>
                </div>
                
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-1 text-sm text-gray-600 hover:text-orange-600">
                    <ExternalLink className="w-4 h-4" />
                    View
                  </button>
                  {donation.status === 'completed' && (
                    <button className="flex items-center gap-1 text-sm text-gray-600 hover:text-orange-600">
                      <Download className="w-4 h-4" />
                      Receipt
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentDonations;
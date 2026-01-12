'use client'

import { useState } from 'react';
import { Download, Printer, FileText, Calendar } from 'lucide-react';

const GenerateReceipts = () => {
  const [selectedYear, setSelectedYear] = useState('2024');

  // Mock receipts data
  const receipts = [
    {
      id: 'RCPT-2024-001',
      donationId: 'DON-2024-001',
      amount: 500,
      date: '15 Dec 2024',
      cause: 'Feed a Homeless Person',
      certificateNo: '80G-2024-12345'
    },
    {
      id: 'RCPT-2024-002',
      donationId: 'DON-2024-002',
      amount: 1000,
      date: '10 Dec 2024',
      cause: 'School Bag for Children',
      certificateNo: '80G-2024-12346'
    },
    // Add more receipts as needed
  ];

  const financialYears = ['2024', '2023', '2022', '2021'];

  const handleDownloadAll = () => {
    console.log('Downloading all receipts for', selectedYear);
  };

  // Format currency with ₹ symbol
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800 mb-2">Generate Receipts</h2>
          <p className="text-gray-600 text-sm">
            Download 80G tax exemption certificates for your donations
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Year Selector */}
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              {financialYears.map((year) => (
                <option key={year} value={year}>
                  Financial Year {year}
                </option>
              ))}
            </select>
          </div>

          {/* Download All Button */}
          <button
            onClick={handleDownloadAll}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Download className="w-4 h-4" />
            Download All ({selectedYear})
          </button>
        </div>
      </div>

      {/* Receipts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {receipts.map((receipt) => (
          <div
            key={receipt.id}
            className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(receipt.amount)}
                </div>
                <div className="text-xs text-gray-500">{receipt.date}</div>
              </div>
            </div>

            <h3 className="font-bold text-gray-800 mb-2">{receipt.cause}</h3>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Receipt ID:</span>
                <span className="font-medium">{receipt.id}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Certificate No:</span>
                <span className="font-medium">{receipt.certificateNo}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Donation ID:</span>
                <span className="font-medium">{receipt.donationId}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 flex items-center justify-center gap-2 bg-orange-50 text-orange-600 hover:bg-orange-100 py-2 rounded-lg text-sm font-medium transition-colors">
                <Download className="w-4 h-4" />
                Download
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50 py-2 rounded-lg text-sm font-medium transition-colors">
                <Printer className="w-4 h-4" />
                Print
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Tax Benefits Info */}
      <div className="mt-8 p-6 bg-gray-50 rounded-lg">
        <h4 className="font-bold text-gray-800 mb-3">Tax Benefits Information</h4>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>• All donations to ELPURBUDDY are eligible for 50% tax deduction under Section 80G</li>
          <li>• Receipts can be used while filing Income Tax Returns</li>
          <li>• Certificates are valid for the financial year in which donation was made</li>
          <li>• For any queries regarding tax benefits, contact founder@ELPURBUDDY.org</li>
        </ul>
      </div>
    </div>
  );
};

export default GenerateReceipts;

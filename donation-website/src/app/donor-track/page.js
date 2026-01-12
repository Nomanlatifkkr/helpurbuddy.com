'use client';

export default function DonorTrackPage() {
  return (
    <main className="bg-[#fdf7ef] min-h-screen px-4 py-10 mt-10 mb-10">
      
      {/* PAGE HEADER */}
      <div className="max-w-6xl mx-auto mb-8">
        <h1 className="text-3xl font-bold">Donor Track</h1>
        <p className="text-sm text-gray-500 mt-1">Home &gt; Donor Track</p>
      </div>

      {/* CARD */}
      <div className="max-w-6xl mx-auto bg-[#fff9ef] rounded-2xl shadow-lg border border-[#e6f1f4] p-6 md:p-10">

        {/* TOP INFO */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          
          {/* LEFT */}
          <div>
            <span className="inline-block bg-green-600 text-white text-xs font-semibold px-3 py-1 rounded-full mb-2">
              Completed
            </span>

            <h2 className="text-2xl font-bold mt-2">U2A7TE</h2>
          </div>

          {/* INFO GRID */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
            <div>
              <p className="text-gray-500">Category</p>
              <p className="font-semibold text-lg">stray_dog</p>
            </div>

            <div>
              <p className="text-gray-500">Name of Parcel :</p>
              <p className="font-semibold text-lg">Akshat Choudhary</p>
            </div>

            <div>
              <p className="text-gray-500">Count</p>
              <p className="font-semibold text-lg">1</p>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-8">
          <button className="border border-green-500 text-green-600 rounded-lg py-2 font-medium hover:bg-green-50 transition">
            Get Tax Benefits Now
          </button>

          <button className="border border-blue-500 text-blue-600 rounded-lg py-2 font-medium hover:bg-blue-50 transition">
            Click To View Photos
          </button>

          <button className="border border-gray-800 text-gray-800 rounded-lg py-2 font-medium hover:bg-gray-100 transition">
            Generate Receipt
          </button>

          <button className="border border-red-500 text-red-600 rounded-lg py-2 font-medium hover:bg-red-50 transition">
            Download All Images
          </button>

          <button className="border border-red-600 text-red-600 rounded-lg py-2 font-medium hover:bg-red-50 transition">
            Get on WhatsApp
          </button>
        </div>

        {/* STATUS TIMELINE */}
        <div className="mt-12">
          <h3 className="text-xl font-semibold mb-6">Current Status</h3>

          <div className="relative pl-6 space-y-8">
            {/* LINE */}
            <div className="absolute left-2 top-2 bottom-2 w-px bg-green-300" />

            {/* ITEM */}
            <div className="relative flex items-start gap-4">
              <span className="w-4 h-4 bg-green-500 rounded-full border-4 border-white z-10"></span>
              <div>
                <p className="font-semibold">Donation created</p>
                <p className="text-sm text-gray-500">13/08/2025</p>
              </div>
            </div>

            <div className="relative flex items-start gap-4">
              <span className="w-4 h-4 bg-green-500 rounded-full border-4 border-white z-10"></span>
              <div>
                <p className="font-semibold">Schedule on</p>
                <p className="text-sm text-gray-500">Aug. 14, 2025</p>
              </div>
            </div>

            <div className="relative flex items-start gap-4">
              <span className="w-4 h-4 bg-green-500 rounded-full border-4 border-white z-10"></span>
              <div>
                <p className="font-semibold">Delivering to the beneficiary</p>
              </div>
            </div>

            <div className="relative flex items-start gap-4">
              <span className="w-4 h-4 bg-green-500 rounded-full border-4 border-white z-10"></span>
              <div>
                <p className="font-semibold">Served to the beneficiary</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}

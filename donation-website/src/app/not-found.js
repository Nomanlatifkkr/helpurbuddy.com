'use client';

import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#fdf7ef] flex items-center justify-center px-4">
      <div className="max-w-md text-center">

        {/* ERROR CODE */}
        <h1 className="text-[120px] font-extrabold text-gray-300 leading-none">
          404
        </h1>

        {/* MESSAGE */}
        <h2 className="text-2xl font-bold mt-4">
          Page Not Found
        </h2>

        <p className="text-gray-600 mt-3">
          Sorry, the page you are looking for doesn’t exist or has been moved.
        </p>

        {/* ACTION */}
        <div className="mt-8 flex justify-center gap-4">
          <Link
            href="/"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Go Home
          </Link>

          <Link
            href="/contact"
            className="border border-gray-300 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition"
          >
            Contact Support
          </Link>
        </div>

      </div>
    </main>
  );
}


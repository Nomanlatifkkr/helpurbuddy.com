'use client';

export default function Error({ error, reset }) {
  return (
    <main className="min-h-screen bg-[#fdf7ef] flex items-center justify-center px-4">
      <div className="max-w-md text-center">

        {/* ICON */}
        <div className="text-red-500 text-6xl mb-4">⚠️</div>

        <h1 className="text-3xl font-bold">
          Something went wrong
        </h1>

        <p className="text-gray-600 mt-3">
          An unexpected error occurred. Please try again or contact support.
        </p>

        {/* ACTIONS */}
        <div className="mt-8 flex justify-center gap-4">
          <button
            onClick={() => reset()}
            className="bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 transition"
          >
            Try Again
          </button>

          <a
            href="/"
            className="border border-gray-300 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition"
          >
            Go Home
          </a>
        </div>

      </div>
    </main>
  );
}

// app/gallery/page.js
import GalleryDemo from './components/GalleryDemo'

export const metadata = {
  title: 'Gallery - Our Impact',
  description: 'Explore our gallery of impactful moments and initiatives',
}

export default function GalleryPage() {
  return (
    <main className="bg-[#fdf7ef] min-h-screen mt-10">
      
      {/* PAGE HEADER */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-1">Our Gallery</h1>
        <p className="text-gray-600">
          Explore moments from our initiatives and see the impact we create together.
        </p>
      </div>

      <GalleryDemo />

    </main>
  );
}
// components/GalleryDemo.jsx
'use client'
import { useState, useEffect } from "react";
import { galleryAPI } from '../../../lib/api/galleryAPI'

// Default categories (can be fetched dynamically)
const defaultCategories = [
  "ALL IMAGES",
  "EDUCATION",
  "HOMELESS",
  "CHILD CARE",
  "STRAY DOG",
  "PLANT TREE",
];

export default function GalleryDemo() {
  const [active, setActive] = useState("ALL IMAGES");
  const [categories, setCategories] = useState(defaultCategories);
  const [galleryItems, setGalleryItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch gallery data
  const fetchGalleryData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch gallery items
      const categoryParam = active === "ALL IMAGES" ? null : active;
      const galleryResponse = await galleryAPI.getAllGallery(categoryParam);
      
      if (galleryResponse.success) {
        setGalleryItems(galleryResponse.gallery || []);
        setFilteredItems(galleryResponse.gallery || []);
      } else {
        throw new Error(galleryResponse.message || 'Failed to fetch gallery');
      }
      
      // Fetch categories (optional - if you want dynamic categories)
      try {
        const categoriesResponse = await galleryAPI.getCategories();
        if (categoriesResponse.success && categoriesResponse.categories.length > 0) {
          setCategories(["ALL IMAGES", ...categoriesResponse.categories]);
        }
      } catch (catError) {
        console.error('Failed to fetch categories:', catError);
        // Keep default categories
      }
      
    } catch (err) {
      console.error('Error fetching gallery:', err);
      setError(err.message || 'Failed to load gallery. Please try again later.');
      // Fallback to demo data
      setGalleryItems([]);
      setFilteredItems([]);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchGalleryData();
  }, []);

  // Filter items when active category changes
  useEffect(() => {
    if (active === "ALL IMAGES") {
      setFilteredItems(galleryItems);
    } else {
      const filtered = galleryItems.filter(item => item.category === active);
      setFilteredItems(filtered);
    }
  }, [active, galleryItems]);

  // Handle category filter
  const handleCategoryClick = (category) => {
    setActive(category);
  };

  // Handle refresh
  const handleRefresh = () => {
    fetchGalleryData();
  };

  if (loading) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-12">
        {/* Loading FILTER BAR */}
        <div className="flex flex-wrap gap-5 justify-center mb-12">
          {categories.map(cat => (
            <div
              key={cat}
              className="h-8 w-24 bg-gray-200 rounded animate-pulse"
            />
          ))}
        </div>

        {/* Loading GALLERY GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, index) => (
            <div
              key={index}
              className="aspect-square bg-gray-200 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center py-12">
          <div className="text-red-500 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold mb-2">Error Loading Gallery</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={handleRefresh}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 py-12">
      {/* FILTER BAR */}
      <div className="flex flex-wrap gap-5 justify-center mb-12">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => handleCategoryClick(cat)}
            className={`text-sm font-semibold tracking-wide transition
              ${active === cat 
                ? "text-blue-600 border-b-2 border-blue-600" 
                : "text-gray-500 hover:text-black"}
            `}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* GALLERY GRID */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold mb-2">No Images Found</h3>
          <p className="text-gray-600">
            {active === "ALL IMAGES" 
              ? "No gallery items available yet." 
              : `No images found in "${active}" category.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredItems.map(item => (
            <div
              key={item._id || item.id}
              className="group relative overflow-hidden rounded-2xl bg-gray-200"
            >
              {/* IMAGE */}
              <img
                src={item.imageUrl || item.image}
                alt={item.title}
                className="w-full h-full object-cover aspect-square 
                           transition-transform duration-700 
                           group-hover:scale-110"
                onError={(e) => {
                  e.target.src = "https://images.unsplash.com/photo-1554048612-b6a482bc67e5?w=800&q=80";
                }}
              />

              {/* DARK OVERLAY */}
              <div className="absolute inset-0 bg-black/60 opacity-0 
                              group-hover:opacity-100 transition duration-300" />

              {/* SLIDE INFO PANEL */}
              <div className="absolute top-0 right-0 h-full w-[85%]
                              bg-black rounded-l-3xl p-5
                              flex flex-col justify-end
                              translate-x-full group-hover:translate-x-0
                              transition-transform duration-500 ease-out">

                {/* CATEGORY TAG */}
                <span className="bg-blue-600 text-white text-xs font-semibold 
                                 px-3 py-1 rounded-full w-fit mb-3">
                  {item.category}
                </span>

                {/* TITLE */}
                <h3 className="text-white text-lg font-semibold leading-snug line-clamp-2">
                  {item.title}
                </h3>

                {/* DESCRIPTION */}
                <p className="text-gray-300 text-sm mt-2 line-clamp-3">
                  {item.description || item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      
    </section>
  );
}
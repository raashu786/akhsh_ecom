import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronUp, ChevronDown } from "lucide-react";

interface CategoryItem {
  name?: string;
  title?: string;
  image?: string;
  imageUrl?: string;
  categoryId?: string;
  slug?: string;
  id?: string | number;
}

interface ElectronicCategoryCardProps {
  item: CategoryItem;
  variant?: "grid" | "carousel";
}

const ElectronicCategoryCard = ({ item, variant = "grid" }: ElectronicCategoryCardProps) => {
  const navigate = useNavigate();

  const name = item.name || item.title || "Category";
  const image = item.imageUrl || item.image || "https://via.placeholder.com/120";
  const id = item.categoryId || item.slug || item.id;

  return (
    <div
      onClick={() => navigate(`/products/${id}`)}
      className={`
        group cursor-pointer
        ${variant === "carousel" ? "w-full" : "w-full max-w-[140px] sm:max-w-[160px] lg:max-w-[120px]"}
        bg-white
        rounded-0
        shadow-lg
        hover:shadow-2xl
        transition-all
        duration-300
        p-4 sm:p-4
        flex
        flex-col
        items-center
        border border-gray-100
        hover:border-[#00927c]
        hover:scale-[1.02]
        active:scale-[0.98]
      `}
    >
      {/* IMAGE FLOATING (3D EFFECT) */}
      <div className="relative -mt-10 mb-2">
        <div className={`
          ${variant === "carousel" ? "w-20 h-20 sm:w-24 sm:h-24" : "w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28"}
          rounded-full
          bg-gradient-to-br from-blue-50 via-white to-pink-50
          shadow-xl
          overflow-hidden
          border-2 border-white
          group-hover:border-[#00927c]
          transition-all duration-300
        `}>
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            loading="lazy"
          />
        </div>

        {/* GLOW EFFECT */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-200/30 to-pink-200/30 blur-xl -z-10 group-hover:blur-2xl transition-all duration-500" />
        
        {/* IMAGE SHADOW */}
        <div className="absolute inset-0 rounded-full blur-md bg-gradient-to-t from-black/10 via-transparent to-transparent translate-y-4 -z-20" />
      </div>

      {/* TITLE */}
      <div className="w-full text-center">
        <p
          className={`
            ${variant === "carousel" ? "text-xs sm:text-sm" : "text-xs sm:text-sm md:text-xs"}
            font-bold
            text-gray-900
            line-clamp-2
            px-1
            group-hover:text-[#00927c]
            transition-colors duration-300
          `}
        >
          {name}
        </p>
        <div className="
          w-6 h-0.5
          bg-gradient-to-r from-[#00927c] to-[#00b894]
          rounded-full
          mx-auto
          mt-1
          opacity-0
          group-hover:opacity-100
          group-hover:w-8
          transition-all duration-300
        " />
      </div>
    </div>
  );
};

// Main Container Component
interface ElectronicCategoryContainerProps {
  items: CategoryItem[];
  maxVisible?: number;
  showScrollButtons?: boolean;
  forceCarousel?: boolean; // Add this prop to force carousel
}

const ElectronicCategoryContainer = ({ 
  items, 
  maxVisible = 14,
  showScrollButtons = true,
  forceCarousel = false // Default to false
}: ElectronicCategoryContainerProps) => {
  const [showCarousel, setShowCarousel] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  // Check if we need carousel mode - CHANGED TO >= maxVisible
  useEffect(() => {
    // Use forceCarousel OR if items >= maxVisible
    setShowCarousel(forceCarousel || items.length >= maxVisible);
  }, [items.length, maxVisible, forceCarousel]);

  // Check scroll position for button visibility
  const checkScrollPosition = () => {
    if (carouselRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = carouselRef.current;
      setCanScrollUp(scrollTop > 0);
      setCanScrollDown(scrollTop < scrollHeight - clientHeight - 10);
    }
  };

  // Scroll carousel vertically
  const scrollCarousel = (direction: 'up' | 'down') => {
    if (!carouselRef.current) return;
    
    const scrollAmount = direction === 'up' ? -200 : 200;
    carouselRef.current.scrollBy({ top: scrollAmount, behavior: 'smooth' });
    
    // Recheck scroll position after scrolling
    setTimeout(checkScrollPosition, 300);
  };

  // Add scroll event listener
  useEffect(() => {
    const currentRef = carouselRef.current;
    if (currentRef) {
      currentRef.addEventListener('scroll', checkScrollPosition);
      // Initial check
      setTimeout(checkScrollPosition, 100);
    }
    return () => {
      if (currentRef) {
        currentRef.removeEventListener('scroll', checkScrollPosition);
      }
    };
  }, [items]); // Re-run when items change

  // Responsive grid layout (for fewer items)
  if (!showCarousel) {
    return (
      <div 
        ref={containerRef}
        className="
          w-full
          py-4 sm:py-6 lg:py-8
          px-4 sm:px-6 lg:px-8
        "
      >
        <div className="
          grid
          grid-cols-2
          sm:grid-cols-3
          md:grid-cols-4
          lg:grid-cols-5
          xl:grid-cols-7
          gap-3
          sm:gap-4
          md:gap-6
          justify-items-center
        ">
          {items.map((item, index) => (
            <div key={item.id || index} className="w-full flex justify-center">
              <ElectronicCategoryCard item={item} variant="grid" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Carousel layout (for 14 or more items)
  return (
    <div 
      ref={containerRef}
      className="
        w-full
        py-4 sm:py-6 lg:py-8
        px-4 sm:px-6 lg:px-8
        relative
      "
    >
      {/* Scroll Buttons */}
      {showScrollButtons && (
        <>
          <button
            onClick={() => scrollCarousel('up')}
            disabled={!canScrollUp}
            className="
              absolute
              left-1/2
              -translate-x-1/2
              top-2
              p-2
              rounded-full
              bg-white/90
              backdrop-blur-sm
              border border-gray-200
              shadow-lg
              hover:shadow-xl
              hover:bg-[#00927c]/10
              hover:border-[#00927c]/30
              disabled:opacity-30
              disabled:cursor-not-allowed
              transition-all
              duration-300
              z-10
              hover:scale-110
              active:scale-95
            "
            aria-label="Scroll up"
          >
            <ChevronUp className="w-5 h-5 text-gray-700 hover:text-[#00927c]" />
          </button>
          
          <button
            onClick={() => scrollCarousel('down')}
            disabled={!canScrollDown}
            className="
              absolute
              left-1/2
              -translate-x-1/2
              bottom-2
              p-2
              rounded-full
              bg-white/90
              backdrop-blur-sm
              border border-gray-200
              shadow-lg
              hover:shadow-xl
              hover:bg-[#00927c]/10
              hover:border-[#00927c]/30
              disabled:opacity-30
              disabled:cursor-not-allowed
              transition-all
              duration-300
              z-10
              hover:scale-110
              active:scale-95
            "
            aria-label="Scroll down"
          >
            <ChevronDown className="w-5 h-5 text-gray-700 hover:text-[#00927c]" />
          </button>
        </>
      )}

      {/* Gradient Fades - Only show if content is scrollable */}
      {(canScrollUp || canScrollDown) && (
        <>
          <div className="
            absolute
            top-0
            left-0
            right-0
            h-12
            bg-gradient-to-b from-white via-white/90 to-transparent
            z-5
            pointer-events-none
          " />
          <div className="
            absolute
            bottom-0
            left-0
            right-0
            h-12
            bg-gradient-to-t from-white via-white/90 to-transparent
            z-5
            pointer-events-none
          " />
        </>
      )}

      {/* Carousel Container */}
      <div
        ref={carouselRef}
        className="
          h-[500px] sm:h-[550px] md:h-[600px]
          overflow-y-auto
          scrollbar-thin
          scrollbar-thumb-gray-300
          scrollbar-track-transparent
          hover:scrollbar-thumb-[#00927c]/40
          py-4
          px-2
          grid
          grid-cols-1
          sm:grid-cols-2
          md:grid-cols-3
          lg:grid-cols-4
          xl:grid-cols-5
          2xl:grid-cols-6
          gap-4
          sm:gap-5
          md:gap-6
          auto-rows-min
          justify-items-center
        "
        style={{ scrollbarWidth: 'thin' }}
        onLoad={checkScrollPosition} // Check on load
      >
        {items.map((item, index) => (
          <div key={item.id || index} className="w-full max-w-[200px]">
            <ElectronicCategoryCard item={item} variant="carousel" />
          </div>
        ))}
      </div>

      {/* Item Count Indicator */}
      <div className="
        text-center
        mt-4
        text-sm
        text-gray-600
        font-medium
      ">
        <span className="
          bg-gray-100
          px-3
          py-1
          rounded-full
          inline-flex
          items-center
          gap-2
        ">
          <span className="w-2 h-2 bg-[#00927c] rounded-full animate-pulse"></span>
          Showing {items.length} categories
          <span className="w-2 h-2 bg-[#00927c] rounded-full animate-pulse"></span>
        </span>
      </div>
    </div>
  );
};

// Usage component that maintains your existing API logic
interface ElectronicCategoryProps {
  userTopCategories: Array<{
    id: number;
    title?: string;
    menuCategoryName?: string;
    image?: string;
    imageUrl?: string;
    categoryId?: string;
    slug?: string;
    // Add other properties from your API
    [key: string]: any;
  }>;
  images: Record<number, string>;
  loading?: boolean;
  error?: string;
  isSmallScreen?: boolean;
  forceCarousel?: boolean; // Add this prop
}

const ElectronicCategory = ({
  userTopCategories,
  images,
  loading,
  error,
  isSmallScreen = false,
  forceCarousel = false // Add default
}: ElectronicCategoryProps) => {
  // Transform the data to match CategoryItem interface
  const transformedItems = React.useMemo(() => {
    if (!userTopCategories) return [];
    
    return userTopCategories.map((cat) => ({
      id: cat.id,
      name: cat.title || cat.menuCategoryName,
      title: cat.title || cat.menuCategoryName,
      image: cat.image,
      imageUrl: cat.id ? images[cat.id] : cat.imageUrl || cat.image,
      categoryId: cat.categoryId || cat.id?.toString(),
      slug: cat.slug || cat.id?.toString(),
      menuCategoryId: cat.menuCategoryId,
      menuCategoryName: cat.menuCategoryName,
      menuCategoryLevel: cat.menuCategoryLevel,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
    }));
  }, [userTopCategories, images]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00927c]"></div>
        <span className="ml-3 text-gray-600">Loading categories...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="text-red-600 bg-red-50 px-4 py-3 rounded-lg">
          Failed to load categories: {error}
        </div>
      </div>
    );
  }

  if (!transformedItems || transformedItems.length === 0) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="text-gray-500 bg-gray-50 px-4 py-3 rounded-lg">
          No categories available
        </div>
      </div>
    );
  }

  // Set max visible items based on screen size
  const maxVisibleItems = isSmallScreen ? 5 : 14;

  return (
    <ElectronicCategoryContainer
      items={transformedItems}
      maxVisible={maxVisibleItems}
      showScrollButtons={!isSmallScreen}
      forceCarousel={forceCarousel} // Pass the forceCarousel prop
    />
  );
};

// Export both components
export { ElectronicCategoryCard, ElectronicCategoryContainer, ElectronicCategory };
export default ElectronicCategoryCard;
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { AppDispatch, RootState } from "../../../../Redux Toolkit/Store";
import {
  fetchHomeBannerImage,
  fetchUserHomeBanners,
} from "../../../../Redux Toolkit/Admin/HomeBannerSlice";

/* ===================== GRID CAROUSEL ===================== */

interface GridCarouselProps {
  banner: {
    id: number;
    categoryId: string;
    categoryName: string;
    images: number[];
  };
  imageUrls: string[];
  gridClass: string;
}

const GridCarousel: React.FC<GridCarouselProps> = ({
  banner,
  imageUrls,
  gridClass,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();

  /* Auto slide */
 useEffect(() => {
  if (imageUrls.length > 1) {
    intervalRef.current = setInterval(() => {
      setCurrentIndex((i) => (i + 1) % imageUrls.length);
    }, 60000);
  }

  return () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };
}, [imageUrls.length]);


  return (
    <div
      className={`relative overflow-hidden rounded-md cursor-pointer ${gridClass}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => navigate(`/category/${banner.categoryId}`)}
    >
      <img
        src={imageUrls[currentIndex]}
        alt={banner.categoryName}
        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
      />

      {hovered && imageUrls.length > 1 && (
        <>
          <button
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1 rounded-full"
            onClick={(e) => {
              e.stopPropagation();
              setCurrentIndex((i) =>
                i === 0 ? imageUrls.length - 1 : i - 1
              );
            }}
          >
            <ChevronLeft size={22} />
          </button>

          <button
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1 rounded-full"
            onClick={(e) => {
              e.stopPropagation();
              setCurrentIndex((i) => (i + 1) % imageUrls.length);
            }}
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}

      <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-3">
        <h3 className="text-white font-semibold">
          {banner.categoryName}
        </h3>
      </div>
    </div>
  );
};

/* ===================== TOP BRAND GRID ===================== */

const TopBrand: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { userBanners, images, loading } = useSelector(
    (state: RootState) => state.homeBanner
  );

  /* Fetch banners */
  useEffect(() => {
    dispatch(fetchUserHomeBanners());
  }, [dispatch]);

  /* Fetch images */
  useEffect(() => {
    userBanners
      .filter((b) => b.section === "GRID")
      .forEach((banner) => {
        banner.images.forEach((id) => {
          if (!images[id]) {
            dispatch(fetchHomeBannerImage(id));
          }
        });
      });
  }, [dispatch, userBanners, images]);

  const gridBanners = userBanners
    .filter((b) => b.section === "GRID")
    .slice(0, 6);

  const gridClasses = [
    "col-span-3 row-span-12",
    "col-span-2 row-span-6",
    "col-span-4 row-span-6",
    "col-span-3 row-span-12",
    "col-span-4 row-span-6",
    "col-span-2 row-span-6",
  ];

  if (loading) return <div className="h-60">Loading...</div>;

  return (
    <div className="grid grid-cols-12 grid-rows-12 gap-4 px-5 lg:px-20 my-8 lg:h-[600px]">
      {gridBanners.map((banner, index) => {
        const imageUrls = banner.images
          .map((id) => images[id])
          .filter(Boolean);

        if (!imageUrls.length) return null;

        return (
          <GridCarousel
            key={banner.id}
            banner={banner}
            imageUrls={imageUrls}
            gridClass={gridClasses[index]}
          />
        );
      })}
    </div>
  );
};

export default TopBrand;

import React, { useEffect } from "react";
import ElectronicCategoryCard from "./ElectronicCategoryCard";
import {
  useMediaQuery,
  CircularProgress,
  Typography,
} from "@mui/material";
import { useAppDispatch, useAppSelector } from "../../../../Redux Toolkit/Store";
import {
  fetchUserTopCategories,
  fetchTopCategoryImage,
} from "../../../../Redux Toolkit/Admin/TopCategorySlice";

const ElectronicCategory = () => {
  const dispatch = useAppDispatch();
  const isSmallScreen = useMediaQuery("(max-width:600px)");

  const { userTopCategories, images, loading, error } = useAppSelector(
    (state) => state.topCategory
  );

  // Fetch categories
  useEffect(() => {
    dispatch(fetchUserTopCategories());
  }, [dispatch]);

  // Fetch images for each category
  useEffect(() => {
    if (userTopCategories?.length) {
      userTopCategories.forEach((cat) => {
        if (cat.id && !images[cat.id]) {
          dispatch(fetchTopCategoryImage(cat.id));
        }
      });
    }
  }, [dispatch, userTopCategories, images]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-10">
        <CircularProgress />
        <Typography className="ml-2">Loading categories...</Typography>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center py-10">
        <Typography color="error">
          Failed to load categories: {error}
        </Typography>
      </div>
    );
  }

  if (!userTopCategories || userTopCategories.length === 0) {
    return (
      <div className="flex justify-center items-center py-10">
        <Typography>No electronic categories available</Typography>
      </div>
    );
  }

  const itemsToShow = isSmallScreen
    ? Math.min(5, userTopCategories.length)
    : userTopCategories.length;

  return (
  <div
  className="
    flex
    gap-4
    overflow-x-auto
    whitespace-nowrap
    no-scrollbar
    px-4
    py-6
  "
>
      {userTopCategories.slice(0, itemsToShow).map((item) => (
        <ElectronicCategoryCard
          key={item.id}
          item={{
            ...item,
            imageUrl: item.id ? images[item.id] : undefined,
          }}
        />
      ))}
    </div>
  );
};

export default ElectronicCategory;

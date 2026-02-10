import React, { useState } from "react";
import { Box, TextField, IconButton, useMediaQuery } from "@mui/material";
import { useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";

const CategorySheet = ({ selectedCategory, setShowSheet }: any) => {
  const navigate = useNavigate();
  const [hoveredItem, setHoveredItem] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (!selectedCategory?.children?.length) return null;

  const handleClick = (id: number) => {
    setShowSheet(false);
    navigate(`/products/${id}`);
  };

  // Filter categories based on search term
  const filteredLevel2 = selectedCategory.children
    .map((lvl2: any) => {
      const filteredChildren = lvl2.children?.filter((lvl3: any) =>
        lvl3.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      return {
        ...lvl2,
        children: filteredChildren,
        hasVisibleChildren: filteredChildren?.length > 0
      };
    })
    .filter((lvl2: any) => lvl2.hasVisibleChildren || searchTerm === "");

  return (
    <Box className="bg-white shadow-xl rounded-lg max-h-[70vh] lg:max-h-[500px] overflow-hidden border border-gray-200">
      {/* Header with category name and search in same row */}
      <Box className="sticky top-0 z-10 bg-white border-b border-gray-200 p-3">
        <Box className="flex items-center justify-between gap-3">
          {/* Category Name */}
          <Box className="flex-1 min-w-0">
            <p className="text-[#00927c] font-bold text-base lg:text-lg truncate">
              {selectedCategory.name}
            </p>
          </Box>
          
          {/* Minimal Search Box */}
          <Box className="w-70 lg:w-56">
            <TextField
              fullWidth
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="small"
              InputProps={{
                startAdornment: <SearchIcon className="text-gray-400 mr-1" fontSize="small" />,
                endAdornment: searchTerm && (
                  <IconButton
                    size="small"
                    onClick={() => setSearchTerm("")}
                    edge="end"
                    sx={{ padding: '4px' }}
                  >
                    <ClearIcon fontSize="small" />
                  </IconButton>
                ),
                className: "bg-gray-50",
                sx: {
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#d1d5db',
                    borderWidth: '1px',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#00927c',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#00927c',
                    borderWidth: '1px',
                  },
                }
              }}
              sx={{
                '& .MuiInputBase-input': {
                  padding: '6px 8px',
                  fontSize: '13px',
                  height: '32px',
                  boxSizing: 'border-box',
                },
                '& .MuiInputBase-root': {
                  height: '36px',
                  borderRadius: '6px',
                },
                '& .MuiOutlinedInput-root': {
                  paddingRight: searchTerm ? '4px' : '8px',
                }
              }}
            />
          </Box>

          {/* Close button for mobile */}
          <IconButton
            onClick={() => setShowSheet(false)}
            size="small"
            className="lg:hidden"
            sx={{ ml: 1 }}
          >
            <ClearIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* Categories Grid - Responsive with minimal gaps */}
      <Box className="overflow-y-auto h-[calc(70vh-80px)] lg:h-[calc(500px-80px)]">
        {filteredLevel2.length === 0 ? (
          <Box className="text-center py-8 px-4">
            <SearchIcon className="text-gray-300 mb-2" sx={{ fontSize: 36 }} />
            <p className="text-gray-500 font-medium text-sm">No results found</p>
            <p className="text-gray-400 text-xs mt-1">
              Try different search terms
            </p>
          </Box>
        ) : (
          <Box className={`p-3 ${
            isMobile 
              ? 'grid grid-cols-1 gap-3' 
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4'
          }`}>
            {filteredLevel2.map((lvl2: any, index: number) => (
              <Box
                key={lvl2.id}
                className={`p-3 rounded-lg ${
                  index % 2 === 0 ? 'bg-slate-50' : 'bg-white'
                } border border-gray-100`}
              >
                {/* Level 2 Category Header - Compact */}
                <Box className="mb-2 p-2 bg-white shadow-xs rounded border border-gray-200">
                  <p className="text-[#00927c] font-semibold text-sm truncate">
                    {lvl2.name}
                  </p>
                </Box>

                {/* Level 3 Categories List - Minimal gaps */}
                {lvl2.children?.length > 0 ? (
                  <Box className="space-y-1.5">
                    {lvl2.children.map((lvl3: any) => (
                      <Box
                        key={lvl3.id}
                        onClick={() => handleClick(lvl3.id)}
                        onMouseEnter={() => setHoveredItem(lvl3.id)}
                        onMouseLeave={() => setHoveredItem(null)}
                        className={`p-2 rounded cursor-pointer transition-all duration-150 border ${
                          hoveredItem === lvl3.id
                            ? 'bg-white shadow-sm border-[#00927c]/30 text-[#00927c]'
                            : 'bg-gray-50 border-gray-200 hover:bg-white hover:shadow-xs'
                        }`}
                      >
                        <Box className="flex items-center justify-between">
                          <span className="font-medium truncate text-gray-800 text-sm">
                            {lvl3.name}
                          </span>
                          {hoveredItem === lvl3.id && (
                            <span className="text-[#00927c] text-xs font-bold ml-1">→</span>
                          )}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                ) : searchTerm ? (
                  <Box className="py-3">
                    <p className="text-gray-400 text-xs text-center">
                      No matches
                    </p>
                  </Box>
                ) : null}
              </Box>
            ))}
          </Box>
        )}
      </Box>

      {/* Footer - Compact */}
      {filteredLevel2.length > 0 && (
        <Box className="sticky bottom-0 bg-white border-t border-gray-200 p-2">
          <Box className="flex justify-between items-center">
            <p className="text-gray-500 text-xs">
              {filteredLevel2.length}/{selectedCategory.children.length} categories
            </p>
            <button
              onClick={() => {
                setShowSheet(false);
                navigate(`/category/${selectedCategory.id}`);
              }}
              className="text-[#00927c] font-semibold hover:text-[#007a65] transition-colors text-xs"
            >
              View all →
            </button>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default CategorySheet;
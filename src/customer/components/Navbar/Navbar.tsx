import {
  Avatar,
  Badge,
  Box,
  Button,
  Drawer,
  IconButton,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import "./Navbar.css";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import StorefrontIcon from "@mui/icons-material/Storefront";
import SearchIcon from "@mui/icons-material/Search";
import MenuIcon from "@mui/icons-material/Menu";
import PersonIcon from "@mui/icons-material/Person";
import FavoriteBorder from "@mui/icons-material/FavoriteBorder";

import CategorySheet from "./CategorySheet";
import DrawerList from "./DrawerList";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../Redux Toolkit/Store";
import { fetchMenuTree } from "../../../Redux Toolkit/Customer/menuSlice";

const Navbar = () => {
  const [showSheet, setShowSheet] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const { tree } = useAppSelector((store) => store.menu);
  const [open, setOpen] = useState(false);

  const theme = useTheme();
  const isLarge = useMediaQuery(theme.breakpoints.up("lg"));
  const isMedium = useMediaQuery(theme.breakpoints.between("md", "lg"));
  const dispatch = useAppDispatch();
  const { user, cart, sellers } = useAppSelector((store) => store);
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(fetchMenuTree());
  }, [dispatch]);

  const toggleDrawer = (newOpen: boolean) => () => {
    setOpen(newOpen);
  };

  const becomeSellerClick = () => {
    if (sellers.profile?.id) {
      navigate("/seller");
    } else navigate("/become-seller");
  };

  // Handle mouse events for category sheet
  const handleCategoryMouseEnter = (item: any) => {
    setSelectedCategory(item);
    setShowSheet(true);
  };

  const handleCategoryMouseLeave = () => {
    // Small delay to prevent immediate closing when moving to sheet
    setTimeout(() => {
      if (!showSheet) {
        setSelectedCategory(null);
      }
    }, 100);
  };

  const handleSheetMouseEnter = () => {
    setShowSheet(true);
  };

  const handleSheetMouseLeave = () => {
    setShowSheet(false);
    setSelectedCategory(null);
  };

  return (
    <Box
      sx={{
        zIndex: 1000,
        position: "sticky",
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: "white",
        backdropFilter: "blur(10px)",
        boxShadow: "0 2px 20px rgba(0, 0, 0, 0.08)",
      }}
    >
      {/* Main Navbar */}
      <Box className="flex items-center justify-between px-4 md:px-6 lg:px-12 xl:px-20 h-16 lg:h-20">
        {/* Left Section - Logo & Menu */}
        <Box className="flex items-center gap-4 md:gap-6 lg:gap-8">
          {/* Mobile Menu Button */}
          {!isLarge && (
            <IconButton
              onClick={toggleDrawer(true)}
              sx={{
                color: "#00927c",
                padding: "8px",
                "&:hover": { backgroundColor: "rgba(0, 146, 124, 0.1)" },
              }}
            >
              <MenuIcon sx={{ fontSize: 28 }} />
            </IconButton>
          )}

          {/* Logo */}
          <Box
            onClick={() => navigate("/")}
            sx={{
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Box
              sx={{
                width: 32,
                height: 32,
                backgroundColor: "#00927c",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: "bold",
                fontSize: "18px",
              }}
            >
              A
            </Box>
            <Box
              sx={{
                fontSize: { xs: "18px", sm: "20px", md: "22px", lg: "24px" },
                fontWeight: 700,
                color: "#00927c",
                letterSpacing: "-0.5px",
              }}
            >
              Akhsh Bazaar
            </Box>
          </Box>

          {/* Desktop Menu Categories */}
          {isLarge && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                height: "100%",
              }}
            >
              {tree.map((item: any) => (
                <Box
                  key={item.id}
                  onMouseEnter={() => handleCategoryMouseEnter(item)}
                  onMouseLeave={handleCategoryMouseLeave}
                  sx={{
                    position: "relative",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    paddingX: 2,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      color: "#00927c",
                      "&::after": {
                        content: '""',
                        position: "absolute",
                        bottom: 0,
                        left: "20%",
                        right: "20%",
                        height: "3px",
                        backgroundColor: "#00927c",
                        borderRadius: "2px 2px 0 0",
                      },
                    },
                  }}
                >
                  <Box
                    sx={{
                      fontWeight: 600,
                      fontSize: "15px",
                      color: "inherit",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.name}
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        {/* Right Section - Icons & Buttons */}
        <Box className="flex items-center gap-2 sm:gap-3 md:gap-4 lg:gap-6">
          {/* Search Icon */}
          <IconButton
            onClick={() => navigate("/search-products")}
            sx={{
              color: "#666",
              padding: { xs: "6px", sm: "8px" },
              "&:hover": { color: "#00927c", backgroundColor: "rgba(0, 146, 124, 0.1)" },
            }}
          >
            <SearchIcon sx={{ fontSize: { xs: 22, sm: 24, md: 26 } }} />
          </IconButton>

          {/* User Account */}
          {user.user ? (
            <IconButton
              onClick={() => navigate("/account/orders")}
              sx={{
                padding: { xs: "6px", sm: "8px" },
                "&:hover": { backgroundColor: "rgba(0, 146, 124, 0.1)" },
              }}
            >
              <Avatar
                sx={{
                  width: { xs: 28, sm: 30, md: 32 },
                  height: { xs: 28, sm: 30, md: 32 },
                  border: "2px solid #e0e0e0",
                  backgroundColor: "#00927c",
                }}
              >
                {user.user?.fullName?.charAt(0).toUpperCase()}
              </Avatar>
            </IconButton>
          ) : (
            <Button
              variant="outlined"
              onClick={() => navigate("/login")}
              startIcon={<PersonIcon sx={{ fontSize: 16 }} />}
              sx={{
                fontSize: { xs: "12px", sm: "13px", md: "14px" },
                padding: { xs: "4px 8px", sm: "6px 12px", md: "8px 16px" },
                borderColor: "#00927c",
                color: "#00927c",
                "&:hover": {
                  borderColor: "#007a65",
                  backgroundColor: "rgba(0, 146, 124, 0.1)",
                },
              }}
            >
              Login
            </Button>
          )}

          {/* Wishlist */}
          <IconButton
            onClick={() => navigate("/wishlist")}
            sx={{
              color: "#666",
              padding: { xs: "6px", sm: "8px" },
              "&:hover": { color: "#00927c", backgroundColor: "rgba(0, 146, 124, 0.1)" },
            }}
          >
            <Badge badgeContent={0} color="error" sx={{ "& .MuiBadge-badge": { fontSize: "10px" } }}>
              <FavoriteBorder sx={{ fontSize: { xs: 22, sm: 24, md: 26 } }} />
            </Badge>
          </IconButton>

          {/* Cart */}
          <IconButton
            onClick={() => navigate("/cart")}
            sx={{
              color: "#666",
              padding: { xs: "6px", sm: "8px" },
              "&:hover": { color: "#00927c", backgroundColor: "rgba(0, 146, 124, 0.1)" },
            }}
          >
            <Badge
              badgeContent={cart.cart?.cartItems.length || 0}
              color="primary"
              sx={{ "& .MuiBadge-badge": { fontSize: "10px" } }}
            >
              <AddShoppingCartIcon sx={{ fontSize: { xs: 22, sm: 24, md: 26 } }} />
            </Badge>
          </IconButton>

          {/* Become Seller Button (Desktop) */}
          {isLarge && (
            <Button
              onClick={becomeSellerClick}
              startIcon={<StorefrontIcon sx={{ fontSize: 18 }} />}
              variant="contained"
              sx={{
                backgroundColor: "#00927c",
                color: "white",
                fontWeight: 600,
                fontSize: "14px",
                padding: "8px 20px",
                borderRadius: "8px",
                textTransform: "none",
                boxShadow: "0 2px 8px rgba(0, 146, 124, 0.3)",
                "&:hover": {
                  backgroundColor: "#007a65",
                  boxShadow: "0 4px 12px rgba(0, 146, 124, 0.4)",
                },
              }}
            >
              Become Seller
            </Button>
          )}
        </Box>
      </Box>

      {/* Mobile Seller Button (if not large screen) */}
      {!isLarge && isMedium && (
        <Box sx={{ px: 4, pb: 2 }}>
          <Button
            onClick={becomeSellerClick}
            startIcon={<StorefrontIcon />}
            variant="outlined"
            fullWidth
            sx={{
              borderColor: "#00927c",
              color: "#00927c",
              fontWeight: 600,
              borderRadius: "8px",
              textTransform: "none",
            }}
          >
            Become Seller
          </Button>
        </Box>
      )}

      {/* Category Sheet */}
      {showSheet && selectedCategory && (
        <Box
          onMouseEnter={handleSheetMouseEnter}
          onMouseLeave={handleSheetMouseLeave}
          sx={{
            position: "absolute",
            top: { xs: "64px", lg: "80px" },
            left: 0,
            right: 0,
            zIndex: 999,
            backgroundColor: "white",
            boxShadow: "0 10px 40px rgba(0, 0, 0, 0.15)",
            borderTop: "1px solid #e0e0e0",
            animation: "slideDown 0.3s ease-out",
            "@keyframes slideDown": {
              from: { opacity: 0, transform: "translateY(-10px)" },
              to: { opacity: 1, transform: "translateY(0)" },
            },
          }}
        >
          <CategorySheet
            setShowSheet={setShowSheet}
            selectedCategory={selectedCategory}
          />
        </Box>
      )}

      {/* Mobile Drawer */}
      <Drawer
        open={open}
        onClose={toggleDrawer(false)}
        PaperProps={{
          sx: {
            width: { xs: "280px", sm: "320px" },
            backgroundColor: "#f8fafc",
          },
        }}
      >
        <DrawerList toggleDrawer={toggleDrawer} />
      </Drawer>
    </Box>
  );
};

export default Navbar;
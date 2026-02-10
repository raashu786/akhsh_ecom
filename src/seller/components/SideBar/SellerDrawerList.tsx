import React from "react";
import DrawerList, { MenuItem } from "./DrawerList";
import {
  Dashboard as DashboardIcon,
  ShoppingBag,
  Inventory,
  Add,
  AccountBalanceWallet,
  ReceiptLong,
  Mail,
  AccountBox,
  Logout,
  NewReleases,
  Refresh,
  CheckCircle,
  AssignmentReturn,
  Category,
  Warning,
 
  List,
  Warehouse,
  CompareArrows,
 
} from "@mui/icons-material";

const sellerMenu: MenuItem[] = [
  {
    name: "Dashboard",
    path: "/seller",
    icon: <DashboardIcon fontSize="small" />,
    activeIcon: <DashboardIcon fontSize="small" />,
  },
  {
    name: "Orders",
    path: "/seller/orders",
    icon: <ShoppingBag fontSize="small" />,
    activeIcon: <ShoppingBag fontSize="small" />,
    badge: "12",
    children: [
      { 
        name: "New Orders", 
        path: "/seller/orders/new",
        icon: <NewReleases fontSize="small" />,
        badge: "5"
      },
      { 
        name: "Processing", 
        path: "/seller/orders/processing",
        icon: <Refresh fontSize="small" />,
        badge: "3"
      },
      { 
        name: "Completed", 
        path: "/seller/orders/completed",
        icon: <CheckCircle fontSize="small" />
      },
      { 
        name: "Returns", 
        path: "/seller/orders/returns",
        icon: <AssignmentReturn fontSize="small" />,
        badge: "2"
      },
    ]
  },
  {
    name: "Products",
    path: "/seller/products",
    icon: <Inventory fontSize="small" />,
    activeIcon: <Inventory fontSize="small" />,
    children: [
      { 
        name: "All Products", 
        path: "/seller/products/all",
        icon: <List fontSize="small" />,
        badge: "124"
      },
      {
    name: "Add Product",
    path: "/seller/add-product",
    icon: <Add fontSize="small" />,
    activeIcon: <Add fontSize="small" />,
  },
      { 
        name: "Categories", 
        path: "/seller/products/categories",
        icon: <Category fontSize="small" />,
        badge: "8"
      },
      { 
        name: "Low Stock", 
        path: "/seller/products/low-stock",
        icon: <Warning fontSize="small" />,
        badge: "7"
      },
    ]
  },
  
  {
    name: "Payment",
    path: "/seller/payment",
    icon: <AccountBalanceWallet fontSize="small" />,
    activeIcon: <AccountBalanceWallet fontSize="small" />,
    badge: "NEW",
  },
  {
    name: "Transaction",
    path: "/seller/transaction",
    icon: <ReceiptLong fontSize="small" />,
    activeIcon: <ReceiptLong fontSize="small" />,
  },
  {
    name: "Inventory",
    path: "/seller/inventory",
    icon: <Mail fontSize="small" />,
    activeIcon: <Mail fontSize="small" />,
    children: [
      { 
        name: "Stock Levels", 
        path: "/seller/inventory/stock",
        icon: <Inventory fontSize="small" />
      },
      { 
        name: "Warehouses", 
        path: "/seller/inventory/warehouses",
        icon: <Warehouse fontSize="small" />,
        badge: "3"
      },
      { 
        name: "Movements", 
        path: "/seller/inventory/movements",
        icon: <CompareArrows fontSize="small" />,
        badge: "45"
      },
    ]
  },
];

const sellerMenu2: MenuItem[] = [
  {
    name: "Account",
    path: "/seller/account",
    icon: <AccountBox fontSize="small" />,
    activeIcon: <AccountBox fontSize="small" />,
   
  },
  {
    name: "Logout",
    action: "logout",
    icon: <Logout fontSize="small" />,
    activeIcon: <Logout fontSize="small" />,
  }
];

interface SellerDrawerListProps {
  toggleDrawer?: any;
}

const SellerDrawerList = ({ toggleDrawer }: SellerDrawerListProps) => {
  return (
    <DrawerList 
      menu={sellerMenu} 
      menu2={sellerMenu2} 
      toggleDrawer={toggleDrawer} 
    />
  );
};

export default SellerDrawerList;
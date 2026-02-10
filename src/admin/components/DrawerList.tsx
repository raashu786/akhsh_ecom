import * as React from "react";


import DrawerList, { MenuItem } from "../../admin seller/components/drawerList/DrawerList";
import DashboardIcon from '@mui/icons-material/Dashboard';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import AddIcon from '@mui/icons-material/Add';
import HomeIcon from '@mui/icons-material/Home';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import IntegrationInstructionsIcon from '@mui/icons-material/IntegrationInstructions';
import MailIcon from "@mui/icons-material/Mail";
import { Category } from "@mui/icons-material";
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import LogoutIcon from '@mui/icons-material/Logout';
import CategoryIcon from '@mui/icons-material/Category';
import LayersIcon from '@mui/icons-material/Layers';

const menu = [
    {
        name: "Dashboard",
        path: "/admin",
        icon: <DashboardIcon className="text-primary-color" />,
        activeIcon: <DashboardIcon className="text-white" />,
    },
    {
    name: "Menu Bar",
    icon: <CategoryIcon className="text-primary-color" />,
    activeIcon: <CategoryIcon className="text-white" />,
    children: [
      {
        name: "Menu Category",
        path: "/admin/menu-categories",
        icon: <CategoryIcon />,
        activeIcon: <CategoryIcon className="text-white" />,
      },
      {
        name: "Sub Category",
        path: "/admin/sub-category",
        icon: <LayersIcon />,
        activeIcon: <LayersIcon className="text-white" />,
      },
    ],
  },
    {
        name: "Coupons",
        path: "/admin/coupon",
        icon: <IntegrationInstructionsIcon className="text-primary-color" />,
        activeIcon: <IntegrationInstructionsIcon className="text-white" />,
    },
    {
        name: "Add New Coupon",
        path: "/admin/add-coupon",
        icon: <AddIcon className="text-primary-color" />,
        activeIcon: <AddIcon className="text-white" />,
    },
    {
        name: "Home Page",
        path: "/admin/home-grid",
        icon: <HomeIcon className="text-primary-color" />,
        activeIcon: <HomeIcon className="text-white" />,
    },
    {
        name: "Electronics Category",
        path: "/admin/electronics-category",
        icon: <ElectricBoltIcon className="text-primary-color" />,
        activeIcon: <ElectricBoltIcon className="text-white" />,
    },
    {
        name: "Shop By Category",
        path: "/admin/shop-by-category",
        icon: <Category className="text-primary-color" />,
        activeIcon: <Category className="text-white" />,
    },
    {
        name: "Deals",
        path: "/admin/deals",
        icon: <LocalOfferIcon className="text-primary-color" />,
        activeIcon: <LocalOfferIcon className="text-white" />,
    },

    {
              name: "Location Master",
              path: "/admin/location-master",
              icon: <MailIcon className="text-primary-color" />,
              activeIcon: <MailIcon className="text-white" />,
          },
    
          {
              name: "Top Category Master",
              path: "/admin/top-category-master",
              icon: <MailIcon className="text-primary-color" />,
              activeIcon: <MailIcon className="text-white" />,
          },
    
          {
              name: "Home Banner Master",
              path: "/admin/home-banner-master",
              icon: <MailIcon className="text-primary-color" />,
              activeIcon: <MailIcon className="text-white" />,
          },
   
];

const menu2: MenuItem[] = [
  {
    name: "Account",
    path: "/admin/account",
    icon: <AccountBoxIcon className="text-primary-color" />,
    activeIcon: <AccountBoxIcon className="text-white" />,
  },
  {
    name: "Logout",
    action: "logout",
    icon: <LogoutIcon className="text-primary-color" />,
    activeIcon: <LogoutIcon className="text-white" />,
  }
];

interface DrawerListProps{
    toggleDrawer?:any;
}

const AdminDrawerList = ({ toggleDrawer }: DrawerListProps) => {

    return (
        <>
            <DrawerList toggleDrawer={toggleDrawer} menu={menu} menu2={menu2}/>
        </>
    );
}; 

export default AdminDrawerList;

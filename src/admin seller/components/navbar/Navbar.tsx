import React, { useState } from "react";
import {useAppSelector } from "../../../Redux Toolkit/Store";

import { 
  Menu, 
  Search, 
  Notifications,
  Person,
  Settings,
  Help,
  ExpandMore,
  Dashboard as DashboardIcon,
  
  Logout
} from "@mui/icons-material";
import { Drawer, IconButton, Badge, Avatar, Menu as MuiMenu, MenuItem, Divider } from "@mui/material";

interface NavbarProps {
  DrawerList?: React.ComponentType<any>;
}

const Navbar = ({ DrawerList }: NavbarProps) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileAnchor, setProfileAnchor] = useState<null | HTMLElement>(null);
  const [notificationsAnchor, setNotificationsAnchor] = useState<null | HTMLElement>(null);
  const [notifications, setNotifications] = useState([
    { id: 1, text: "New order received", time: "5 min ago", read: false },
    { id: 2, text: "Payment confirmed", time: "1 hour ago", read: false },
    { id: 3, text: "Low stock alert", time: "2 hours ago", read: true },
    { id: 4, text: "New message from customer", time: "1 day ago", read: true },
  ]);
const { sellers } = useAppSelector((store) => store);

const sellerName = sellers.profile?.sellerName || "Seller";
const sellerEmail = sellers.profile?.email || "";

const getInitials = (name?: string) => {
  if (!name) return "S";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};
const formatLastLogin = (date?: string) => {
  if (!date) return "—";

  const d = new Date(date);
  return d.toLocaleString();
};


  const toggleDrawer = (open: boolean) => () => {
    setDrawerOpen(open);
  };

  const handleProfileClick = (event: React.MouseEvent<HTMLElement>) => {
    setProfileAnchor(event.currentTarget);
  };

  const handleProfileClose = () => {
    setProfileAnchor(null);
  };

  const handleNotificationsClick = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationsAnchor(event.currentTarget);
  };

  const handleNotificationsClose = () => {
    setNotificationsAnchor(null);
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notif => ({ ...notif, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <>
      <nav className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 shadow-sm">
        <div className="flex items-center justify-between">
          {/* Left Section: Logo & Menu Toggle */}
          <div className="flex items-center space-x-3 lg:space-x-4">
            {/* Menu Toggle - Mobile ONLY */}
            <div className="lg:hidden">
              <IconButton
                onClick={toggleDrawer(true)}
                className="hover:bg-gray-100"
                size="medium"
              >
                <Menu className="text-gray-700" />
              </IconButton>
            </div>

            {/* Logo/Brand */}
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-0 bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center shadow-xs">
                <DashboardIcon className="text-white scale-90 lg:scale-100" />
              </div>
              <div>
                <h1 className="text-lg lg:text-xl font-bold text-gray-900">Akhsh Society</h1>
                <p className="text-xs text-gray-500 hidden lg:block">Manage your business efficiently</p>
              </div>
            </div>

            {/* Desktop Navigation - Quick Stats */}
            <div className="hidden lg:flex items-center space-x-6 ml-6">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="text-sm text-gray-600">Online</span>
              </div>
              <div className="text-sm text-gray-500">|</div>
              <div className="text-sm">
                <span className="text-gray-500">Balance: </span>
                <span className="font-semibold text-gray-900">$4,280</span>
              </div>
              <div className="text-sm text-gray-500">|</div>
              <div className="text-sm">
                <span className="text-gray-500">Orders: </span>
                <span className="font-semibold text-gray-900">24</span>
              </div>
            </div>
          </div>

          {/* Center Section: Search - Responsive */}
          <div className={`flex-1 max-w-2xl mx-4 ${searchOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search orders, products, customers..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
              {searchOpen && (
                <button
                  onClick={() => setSearchOpen(false)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 lg:hidden"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          {/* Right Section: Actions & Profile */}
          <div className="flex items-center space-x-2 lg:space-x-3">
            {/* Search Toggle - Mobile ONLY */}
            <div className="lg:hidden">
              <IconButton
                onClick={() => setSearchOpen(!searchOpen)}
                className="hover:bg-gray-100"
                size="medium"
              >
                <Search className="text-gray-700" />
              </IconButton>
            </div>

            {/* Help - Desktop ONLY */}
            <div className="hidden lg:block">
              <IconButton
                className="hover:bg-gray-100"
                size="medium"
                title="Help"
              >
                <Help className="text-gray-600" />
              </IconButton>
            </div>

            {/* Settings - Desktop ONLY */}
            <div className="hidden lg:block">
              <IconButton
                className="hover:bg-gray-100"
                size="medium"
                title="Settings"
              >
                <Settings className="text-gray-600" />
              </IconButton>
            </div>

            {/* Notifications */}
            <IconButton
              onClick={handleNotificationsClick}
              className="relative hover:bg-gray-100"
              size="medium"
            >
              <Badge 
                badgeContent={unreadCount} 
                color="error"
                className="text-xs"
              >
                <Notifications className="text-gray-700" />
              </Badge>
            </IconButton>

            {/* Profile */}
            <div className="flex items-center">
              <button
                onClick={handleProfileClick}
                className="flex items-center space-x-2 p-1 rounded-0 hover:bg-gray-100 transition-colors"
              >
                <Avatar className="w-8 h-8 lg:w-9 lg:h-9 bg-gradient-to-br rounded-0 from-blue-500 to-blue-700">
  {getInitials(sellerName)}
</Avatar>

<div className="hidden lg:block text-left">
  <p className="text-sm font-semibold text-gray-900">
    {sellerName}
  </p>
  <p className="text-xs text-gray-500">
    {sellerEmail}
  </p>
</div>

                <ExpandMore className="hidden lg:block text-gray-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Stats Bar - Mobile ONLY */}
        <div className="lg:hidden mt-3 pt-3 border-t border-gray-200">
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center p-2 bg-blue-50 rounded-lg">
              <p className="text-xs text-gray-500">Balance</p>
              <p className="text-sm font-semibold text-gray-900">$4,280</p>
            </div>
            <div className="text-center p-2 bg-green-50 rounded-lg">
              <p className="text-xs text-gray-500">Orders</p>
              <p className="text-sm font-semibold text-gray-900">24</p>
            </div>
            <div className="text-center p-2 bg-amber-50 rounded-lg">
              <p className="text-xs text-gray-500">Rating</p>
              <p className="text-sm font-semibold text-gray-900">4.8</p>
            </div>
          </div>
        </div>
      </nav>

      {/* Notifications Menu */}
      <MuiMenu
        anchorEl={notificationsAnchor}
        open={Boolean(notificationsAnchor)}
        onClose={handleNotificationsClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        className="mt-2"
      >
        <div className="px-4 py-2 border-b">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs text-blue-600 hover:text-blue-800"
              >
                Mark all as read
              </button>
            )}
          </div>
        </div>
        <div className="max-h-64 overflow-y-auto">
          {notifications.map((notification) => (
            <MenuItem 
              key={notification.id} 
              className={`px-4 py-3 min-w-64 ${!notification.read ? 'bg-blue-50' : ''}`}
              onClick={handleNotificationsClose}
            >
              <div className="flex items-start space-x-3">
                <div className={`mt-1 w-2 h-2 rounded-full ${notification.read ? 'bg-gray-300' : 'bg-blue-500'}`} />
                <div className="flex-1">
                  <p className="text-sm text-gray-900">{notification.text}</p>
                  <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                </div>
              </div>
            </MenuItem>
          ))}
        </div>
        <Divider />
        <MenuItem onClick={handleNotificationsClose} className="text-center text-blue-600 text-sm">
          View all notifications
        </MenuItem>
      </MuiMenu>

      {/* Profile Menu */}
      <MuiMenu
        anchorEl={profileAnchor}
        open={Boolean(profileAnchor)}
        onClose={handleProfileClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        className="mt-2"
      >
        <div className="px-4 py-3 border-b">
          <div className="flex items-center space-x-3">
            <Avatar className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700">
  {getInitials(sellerName)}
</Avatar>

<div>
  <p className="font-semibold text-gray-900">
    {sellerName}
  </p>
  <p className="text-sm text-gray-500">
    {sellerEmail}
  </p>
  <p className="text-xs text-gray-400 mt-1">
    Seller Account
  </p>
</div>

          </div>
        </div>
        
        <MenuItem onClick={handleProfileClose} className="px-4 py-2.5">
          <Person className="text-gray-600 mr-3" fontSize="small" />
          <span className="text-sm text-gray-700">Profile</span>
        </MenuItem>
        
        <MenuItem onClick={handleProfileClose} className="px-4 py-2.5">
          <Settings className="text-gray-600 mr-3" fontSize="small" />
          <span className="text-sm text-gray-700">Settings</span>
        </MenuItem>
        
        <Divider />
        
        <MenuItem onClick={handleProfileClose} className="px-4 py-2.5">
          <Help className="text-gray-600 mr-3" fontSize="small" />
          <span className="text-sm text-gray-700">Help & Support</span>
        </MenuItem>
        
        <Divider />
        
        <MenuItem onClick={handleProfileClose} className="px-4 py-2.5 text-red-600 hover:text-red-700">
          <Logout className="mr-3" fontSize="small" />
          <span className="text-sm">Logout</span>
        </MenuItem>
        
       <div className="px-4 py-2 border-t bg-gray-50">
  <p className="text-xs text-gray-500">
    {getTimeGreeting()}! Last login: Today, 10:30 AM
  </p>
</div>

      </MuiMenu>

      {/* Mobile Drawer */}
      {DrawerList && (
        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={toggleDrawer(false)}
          PaperProps={{
            sx: {
              width: 280,
              backgroundColor: 'white',
            },
          }}
        >
          <DrawerList toggleDrawer={toggleDrawer} />
        </Drawer>
      )}
    </>
  );
};

export default Navbar;
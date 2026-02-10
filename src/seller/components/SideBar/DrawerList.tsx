import * as React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLogout } from "../../../util/useLogout";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Check,
  Close,

} from "@mui/icons-material";

export interface MenuItem {
  name: string;
  path?: string;
  icon?: React.ReactElement;
  activeIcon?: React.ReactElement;
  children?: MenuItem[];
  action?: "logout";
  badge?: string | number;
}

interface DrawerListProps {
  toggleDrawer?: any;
  menu: MenuItem[];
  menu2: MenuItem[];
}

const DrawerList = ({ toggleDrawer, menu, menu2 }: DrawerListProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useLogout();
  const [activePath, setActivePath] = React.useState(location.pathname);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [hoveredItem, setHoveredItem] = React.useState<string | null>(null);
  const [activeSubmenu, setActiveSubmenu] = React.useState<string | null>(null);
  const [submenuPosition, setSubmenuPosition] = React.useState({ 
    top: 0, 
    left: 0,
    direction: 'right' as 'right' | 'left'
  });
  const hoverTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const menuItemRefs = React.useRef<Record<string, HTMLDivElement | null>>({});
  const submenuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setActivePath(location.pathname);
    
    const findActiveParent = (items: MenuItem[]): string | null => {
      for (const item of items) {
        if (item.children && item.children.length > 0) {
          const hasActiveChild = item.children.some(child => 
            child.path && location.pathname.startsWith(child.path)
          );
          if (hasActiveChild) return item.name;
        }
      }
      return null;
    };
    
    const activeParent = findActiveParent([...menu, ...menu2]) || findActiveParent([...menu2, ...menu]);
    if (activeParent) {
      setActiveSubmenu(activeParent);
    }
  }, [location.pathname, menu, menu2]);

  const calculateSubmenuPosition = (element: HTMLDivElement) => {
    const rect = element.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const submenuWidth = 260;
    
    const spaceOnRight = viewportWidth - rect.right;
    
    if (spaceOnRight >= submenuWidth + 20) {
      return {
        top: rect.top - 4,
        left: rect.right + 8,
        direction: 'right' as const
      };
    } else {
      return {
        top: rect.top - 4,
        left: rect.left - submenuWidth - 8,
        direction: 'left' as const
      };
    }
  };

  const handleMenuClick = (item: MenuItem) => () => {
    if (item.action === "logout") {
      logout();
      return;
    }

    if (item.path && (!item.children || item.children.length === 0)) {
      navigate(item.path);
      setActivePath(item.path);
      setActiveSubmenu(null);
    } else if (item.children && item.children.length > 0) {
      if (activeSubmenu === item.name) {
        setActiveSubmenu(null);
      } else {
        const element = menuItemRefs.current[item.name];
        if (element) {
          const position = calculateSubmenuPosition(element);
          setSubmenuPosition(position);
        }
        setActiveSubmenu(item.name);
      }
    }

    if (toggleDrawer) toggleDrawer(false)();
  };

  const handleMouseEnter = (itemName: string, item: MenuItem) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    
    setHoveredItem(itemName);
    
    const hasChildren = item.children && item.children.length > 0;
    
    if (hasChildren) {
      const element = menuItemRefs.current[itemName];
      if (element) {
        const position = calculateSubmenuPosition(element);
        setSubmenuPosition(position);
        
        hoverTimeoutRef.current = setTimeout(() => {
          setActiveSubmenu(item.name);
        }, 120);
      }
    }
  };

  const handleMouseLeave = (itemName: string) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    
    const isMovingToSubmenu = hoveredItem === itemName && 
      submenuRef.current && 
      submenuRef.current.contains(document.activeElement as Node);
    
    if (!isMovingToSubmenu) {
      hoverTimeoutRef.current = setTimeout(() => {
        const item = [...menu, ...menu2].find(m => m.name === itemName);
        const hasActiveChild = item?.children?.some(child => 
          child.path && activePath.startsWith(child.path)
        );
        
        if (!hasActiveChild) {
          setHoveredItem(null);
          setActiveSubmenu(null);
        }
      }, 150);
    }
  };

  const handleSubmenuClick = (child: MenuItem, parentName: string) => (e: React.MouseEvent) => {
    e.stopPropagation();
    if (child.path) {
      navigate(child.path);
      setActivePath(child.path);
      setActiveSubmenu(parentName);
    }
    if (toggleDrawer) toggleDrawer(false)();
  };

  const closeSubmenu = () => {
    setActiveSubmenu(null);
    setHoveredItem(null);
  };

  const isActive = (path?: string) => {
    if (!path) return false;
    return activePath === path || activePath.startsWith(path + "/");
  };

  // Color mappings for different icons - FIXED TypeScript errors
  const getIconColor = (itemName: string, isActive: boolean) => {
    if (isActive) return "text-white";
    
    const colors: Record<string, string> = {
      "Dashboard": "text-blue-600",
      "Orders": "text-purple-600",
      "Products": "text-emerald-600",
      "Add Product": "text-amber-600",
      "Payment": "text-indigo-600",
      "Transaction": "text-rose-600",
      "Inventory": "text-violet-600",
      "Account": "text-sky-600",
      "Logout": "text-red-500"
    };
    
    return colors[itemName] || "text-gray-600";
  };

  const getChildIconColor = (childName: string, isActive: boolean) => {
    if (isActive) return "text-white";
    
    const colors: Record<string, string> = {
      "New Orders": "text-blue-500",
      "Processing": "text-purple-500",
      "Completed": "text-emerald-500",
      "Returns": "text-rose-500",
      "All Products": "text-cyan-500",
      "Categories": "text-teal-500",
      "Low Stock": "text-amber-500",
      "Stock Levels": "text-violet-500",
      "Warehouses": "text-sky-500",
      "Movements": "text-indigo-500",
      "Profile": "text-blue-400",
      "Settings": "text-gray-500",
      "Security": "text-red-400"
    };
    
    return colors[childName] || "text-gray-500";
  };

  const renderMenuItem = (item: MenuItem, index: number, isSecondary = false) => {
    const active = isActive(item.path);
    const hasChildren = item.children && item.children.length > 0;
    const isHovered = hoveredItem === item.name;
    const isSubmenuOpen = activeSubmenu === item.name;
    const hasActiveChild = item.children?.some(child => isActive(child.path));
    const showSubmenu = isSubmenuOpen && hasChildren;

    return (
      <div
        key={`${item.name}-${index}`}
        ref={(el) => (menuItemRefs.current[item.name] = el)}
        className="relative"
        onMouseEnter={() => handleMouseEnter(item.name, item)}
        onMouseLeave={() => handleMouseLeave(item.name)}
      >
        <motion.div
          onClick={handleMenuClick(item)}
          className={`
            relative group flex items-center px-3 py-2.5 rounded-0 cursor-pointer
            transition-all duration-150 ease-out
            ${active || hasActiveChild
              ? "bg-blue-50/60" 
              : "hover:bg-gray-50/40"
            }
          `}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          {/* Icon - Minimal design */}
          <div className="relative flex-shrink-0">
            <motion.div
              className={`
                w-8 h-8 rounded-0 flex items-center justify-center
                transition-all duration-200
                ${active || hasActiveChild
                  ? `bg-gradient-to-br
                     ${item.name === "Dashboard" ? "from-blue-500 to-blue-600" :
                     item.name === "Orders" ? "from-purple-500 to-purple-600" :
                     item.name === "Products" ? "from-emerald-500 to-emerald-600" :
                     item.name === "Add Product" ? "from-amber-500 to-amber-600" :
                     item.name === "Payment" ? "from-indigo-500 to-indigo-600" :
                     item.name === "Transaction" ? "from-rose-500 to-rose-600" :
                     item.name === "Inventory" ? "from-violet-500 to-violet-600" :
                     item.name === "Account" ? "from-sky-500 to-sky-600" :
                     "from-blue-500 to-blue-600"}`
                  : "bg-gray-100/60"
                }
                ${isHovered ? "ring-1 ring-gray-200" : ""}
              `}
              whileHover={{ scale: 1.05 }}
            >
              <div className="scale-75">
                {React.cloneElement(
                  (active || hasActiveChild) && item.activeIcon ? item.activeIcon : item.icon!,
                  {
                    className: getIconColor(item.name, !!(active || hasActiveChild)) // Fixed: Convert to boolean
                  }
                )}
              </div>
            </motion.div>
            
            {/* Active dot - minimal */}
            {(active || hasActiveChild) && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -right-0.5 -top-0.5 w-1.5 h-1.5 rounded-0 bg-blue-500"
              />
            )}
          </div>

          {/* Text - Minimal */}
          <div className="ml-3 flex-1 min-w-0">
            <span className={`
              text-sm font-medium truncate
              ${active || hasActiveChild ? "text-blue-700 font-semibold" : "text-gray-700"}
              transition-colors duration-150
            `}>
              {item.name}
            </span>
          </div>

          {/* Indicators */}
          <div className="flex items-center space-x-1">
            {/* Badge */}
            {item.badge && (
              <span className={`
                px-1.5 py-0.5 text-xs font-semibold 
                ${active || hasActiveChild 
                  ? "bg-blue-100 text-blue-700" 
                  : "bg-gray-100 text-gray-600"
                }
              `}>
                {item.badge}
              </span>
            )}
            
            {/* Arrow for children */}
            {hasChildren && (
              <motion.div
                animate={{ rotate: isSubmenuOpen ? 90 : 0 }}
                className={`
                  ml-1 w-4 h-4 flex items-center justify-center
                  ${active || hasActiveChild ? "text-blue-500" : "text-gray-400"}
                `}
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Submenu - Minimal square design */}
        <AnimatePresence>
          {showSubmenu && item.children && (
            <motion.div
              ref={submenuRef}
              initial={{ 
                opacity: 0,
                scale: 0.95,
                x: submenuPosition.direction === 'right' ? -8 : 8,
              }}
              animate={{ 
                opacity: 1,
                scale: 1,
                x: 0,
              }}
              exit={{ 
                opacity: 0,
                scale: 0.95,
                x: submenuPosition.direction === 'right' ? -8 : 8,
              }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 30,
              }}
              style={{
                position: 'fixed',
                left: submenuPosition.left,
                top: submenuPosition.top,
                zIndex: 1000
              }}
              className="absolute"
              onMouseEnter={() => {
                if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
              }}
              onMouseLeave={() => handleMouseLeave(item.name)}
            >
              {/* Square Card */}
              <div className="w-64 bg-white shadow-xl border border-gray-200 rounded-0 overflow-hidden">
                {/* Header - Minimal */}
                <div className="px-4 py-3 border-b border-gray-100 bg-white">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-800">{item.name}</h3>
                    <button
                      onClick={closeSubmenu}
                      className="w-6 h-6 flex items-center justify-center rounded hover:bg-gray-100 transition-colors"
                    >
                      <Close className="w-3 h-3 text-gray-500" />
                    </button>
                  </div>
                </div>
                
                {/* Items - Minimal height */}
                <div className="p-2 max-h-64 overflow-y-auto">
                  {item.children.map((child, childIndex) => {
                    const childActive = isActive(child.path);
                    
                    return (
                      <motion.div
                        key={child.name}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: childIndex * 0.03 }}
                        onClick={handleSubmenuClick(child, item.name)}
                        className={`
                          flex items-center px-3 py-2.5 mx-1 mb-1 rounded-md cursor-pointer
                          transition-all duration-150
                          ${childActive 
                            ? "bg-blue-50 border border-blue-100" 
                            : "hover:bg-gray-50"
                          }
                        `}
                        whileHover={{ scale: 1.005 }}
                        whileTap={{ scale: 0.995 }}
                      >
                        {/* Child icon - Minimal */}
                        <div className="flex-shrink-0 mr-3">
                          <div className={`
                            w-7 h-7 rounded flex items-center justify-center
                            transition-colors duration-150
                            ${childActive 
                              ? (child.name.includes("New") ? "bg-blue-100" :
                                 child.name.includes("Processing") ? "bg-purple-100" :
                                 child.name.includes("Completed") ? "bg-emerald-100" :
                                 child.name.includes("Returns") ? "bg-rose-100" :
                                 child.name.includes("All") ? "bg-cyan-100" :
                                 child.name.includes("Categories") ? "bg-teal-100" :
                                 child.name.includes("Low") ? "bg-amber-100" :
                                 child.name.includes("Stock") ? "bg-violet-100" :
                                 child.name.includes("Warehouses") ? "bg-sky-100" :
                                 child.name.includes("Movements") ? "bg-indigo-100" :
                                 child.name.includes("Profile") ? "bg-blue-100" :
                                 child.name.includes("Settings") ? "bg-gray-100" :
                                 child.name.includes("Security") ? "bg-red-100" : "bg-blue-100")
                              : "bg-gray-100"
                            }
                          `}>
                            {child.icon && React.cloneElement(child.icon, {
                              className: getChildIconColor(child.name, !!childActive), // Fixed: Convert to boolean
                              fontSize: "small"
                            })}
                          </div>
                        </div>
                        
                        {/* Child content - Minimal */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className={`
                              text-sm font-medium flex-1 truncate
                              ${childActive 
                                ? (child.name.includes("New") ? "text-blue-700" :
                                   child.name.includes("Processing") ? "text-purple-700" :
                                   child.name.includes("Completed") ? "text-emerald-700" :
                                   child.name.includes("Returns") ? "text-rose-700" :
                                   child.name.includes("All") ? "text-cyan-700" :
                                   child.name.includes("Categories") ? "text-teal-700" :
                                   child.name.includes("Low") ? "text-amber-700" :
                                   child.name.includes("Stock") ? "text-violet-700" :
                                   child.name.includes("Warehouses") ? "text-sky-700" :
                                   child.name.includes("Movements") ? "text-indigo-700" :
                                   child.name.includes("Profile") ? "text-blue-700" :
                                   child.name.includes("Settings") ? "text-gray-700" :
                                   child.name.includes("Security") ? "text-red-700" : "text-blue-700")
                                : "text-gray-700"
                              }
                              transition-colors duration-150
                            `}>
                              {child.name}
                            </span>
                            
                            {/* Child badge - Minimal */}
                            {child.badge && (
                              <span className={`
                                ml-2 px-1.5 py-0.5 text-xs font-semibold 
                                ${childActive 
                                  ? (child.name.includes("New") ? "bg-blue-100 text-blue-700" :
                                     child.name.includes("Processing") ? "bg-purple-100 text-purple-700" :
                                     child.name.includes("Completed") ? "bg-emerald-100 text-emerald-700" :
                                     child.name.includes("Returns") ? "bg-rose-100 text-rose-700" :
                                     child.name.includes("All") ? "bg-cyan-100 text-cyan-700" :
                                     child.name.includes("Categories") ? "bg-teal-100 text-teal-700" :
                                     child.name.includes("Low") ? "bg-amber-100 text-amber-700" :
                                     child.name.includes("Stock") ? "bg-violet-100 text-violet-700" :
                                     child.name.includes("Warehouses") ? "bg-sky-100 text-sky-700" :
                                     child.name.includes("Movements") ? "bg-indigo-100 text-indigo-700" :
                                     child.name.includes("Profile") ? "bg-blue-100 text-blue-700" :
                                     child.name.includes("Settings") ? "bg-gray-100 text-gray-700" :
                                     child.name.includes("Security") ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700")
                                  : "bg-gray-100 text-gray-600"
                                }
                              `}>
                                {child.badge}
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {/* Selection indicator - Minimal */}
                        {childActive && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="ml-2 text-green-500"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
                
                {/* Selected indicator - Minimal */}
                {item.children.some(child => isActive(child.path)) && (
                  <div className="px-4 py-2 border-t border-gray-100 bg-gray-50/50">
                    <div className="flex items-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mr-2" />
                      <span className="text-xs font-medium text-gray-700 truncate">
                        {item.children.find(child => isActive(child.path))?.name}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const filterItems = (items: MenuItem[]): MenuItem[] => {
    if (!searchQuery) return items;
    
    return items.filter(item => {
      const matches = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.children?.some(child => 
          child.name.toLowerCase().includes(searchQuery.toLowerCase())
        ));
      
      if (matches && item.children && item.children.length > 0) {
        return {
          ...item,
          children: item.children.filter(child =>
            child.name.toLowerCase().includes(searchQuery.toLowerCase())
          )
        };
      }
      
      return matches;
    });
  };

  const filteredMenu = React.useMemo(() => {
    return {
      menu: filterItems(menu),
      menu2: filterItems(menu2)
    };
  }, [searchQuery, menu, menu2]);

  return (
    <div className="h-full overflow-hidden bg-white">
      <div className="flex flex-col h-full">
        {/* Search - Minimal */}
        <div className="p-3 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" fontSize="small" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-sm bg-gray-50 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Main Menu */}
        <div className="flex-1 overflow-y-auto py-3 px-2">
          <div className="space-y-0.5">
            {filteredMenu.menu.map((item, index) => renderMenuItem(item, index))}
          </div>
        </div>

        {/* Divider */}
        <div className="px-3 py-2">
          <div className="h-px bg-gray-200" />
        </div>

        {/* Bottom Menu */}
        <div className="pb-3 px-2">
          <div className="space-y-0.5">
            {filteredMenu.menu2.map((item, index) => renderMenuItem(item, index, true))}
          </div>
        </div>

        {/* User Profile - Minimal */}
      </div>
    </div>
  );
};

export default DrawerList;
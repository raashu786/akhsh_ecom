import * as React from "react";
import Divider from "@mui/material/Divider";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../../../Redux Toolkit/Store";
import { performLogout } from "../../../Redux Toolkit/Customer/AuthSlice";
import ExpandMore from "@mui/icons-material/ExpandMore";
import ExpandLess from "@mui/icons-material/ExpandLess";
import Collapse from "@mui/material/Collapse";
import { useLogout } from "../../../util/useLogout";

export interface MenuItem {
  name: string;
  path?: string;
  icon: React.ReactElement;
  activeIcon: React.ReactElement;
  children?: MenuItem[];
  action?: "logout";
}


interface DrawerListProps{
    toggleDrawer?:any;
    menu:MenuItem[];
    menu2:MenuItem[];
    
}

const DrawerList = ({ toggleDrawer,menu,menu2 }: DrawerListProps) => {
    const dispatch = useAppDispatch();
    const location = useLocation();
    const navigate = useNavigate();
    const [openMenus, setOpenMenus] = React.useState<{[key: string]: boolean}>({});

    
     const logout = useLogout();
    const handleMenuClick = (item: MenuItem) => () => {

    if ((item as any).action === "logout") {
        logout();
        return;
    }

        
        // If item has children, toggle dropdown
        if (item.children && item.children.length > 0) {
            setOpenMenus(prev => ({
                ...prev,
                [item.name]: !prev[item.name]
            }));
            return; // Don't navigate for parent items with children
        }
        
        // Navigate only if path exists
        if (item.path) {
            navigate(item.path);
        }
        
        if(toggleDrawer) toggleDrawer(false)();
    }

    const handleChildClick = (child: MenuItem) => () => {
        if (child.path) {
            navigate(child.path);
        }
        if(toggleDrawer) toggleDrawer(false)();
    }

    const isActive = (path?: string) => {
        if (!path) return false;
        return location.pathname === path;
    }

    const isChildActive = (children?: MenuItem[]) => {
        if (!children) return false;
        return children.some(child => location.pathname === child.path);
    }

    const renderMenuItem = (item: MenuItem, index: number) => {
        const active = isActive(item.path) || (item.children && isChildActive(item.children));
        const isParentWithChildren = item.children && item.children.length > 0;
        
        return (
            <div key={`${item.name}-${index}`}>
                <div 
                    onClick={handleMenuClick(item)}
                    className="pr-9 cursor-pointer"
                >
                    <p className={`${active ? "bg-primary-color text-white " : "text-primary-color"} flex items-center justify-between px-5 py-3 rounded-r-full`}>
                        <span className="flex items-center">
                            <ListItemIcon>
                                {active ? item.activeIcon : item.icon}
                            </ListItemIcon>
                            <ListItemText primary={item.name} />
                        </span>
                        {isParentWithChildren && (
                            openMenus[item.name] ? <ExpandLess /> : <ExpandMore />
                        )}
                    </p>
                </div>
                
                {/* Render children if item has children */}
                {isParentWithChildren && (
                    <Collapse in={openMenus[item.name]} timeout="auto" unmountOnExit>
                        <div className="ml-8 space-y-2 mt-1">
                            {item.children!.map((child, childIndex) => {
                                const childActive = isActive(child.path);
                                return (
                                    <div 
                                        key={`${child.name}-${childIndex}`}
                                        onClick={handleChildClick(child)}
                                        className="pr-9 cursor-pointer"
                                    >
                                        <p className={`${childActive ? "bg-primary-color/20 text-primary-color " : "text-gray-600"} flex items-center px-5 py-2 rounded-r-full hover:bg-gray-100`}>
                                            <ListItemIcon>
                                                {child.icon}
                                            </ListItemIcon>
                                            <ListItemText primary={child.name} />
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </Collapse>
                )}
            </div>
        );
    }

    return (
        <div className="h-full">
            <div
                className="flex flex-col justify-between h-full w-[300px] border-r py-5"
            >
                <div>
                    <div className="space-y-2">
                        {menu.map((item, index) => renderMenuItem(item, index))}
                    </div>
                </div>
                <div className="space-y-4">
                    <Divider />
                    <div className="space-y-2">
                        {menu2.map((item, index) => {
                            // For menu2 items, they shouldn't have children
                            const active = isActive(item.path);
                            return (
                                <div 
                                    key={`${item.name}-${index}`}
                                    onClick={handleMenuClick(item)}
                                    className="pr-9 cursor-pointer"
                                >
                                    <p className={`${active ? "bg-primary-color text-white " : "text-primary-color"} flex items-center px-5 py-3 rounded-r-full`}>
                                        <ListItemIcon>
                                            {active ? item.activeIcon : item.icon}
                                        </ListItemIcon>
                                        <ListItemText primary={item.name} />
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DrawerList;
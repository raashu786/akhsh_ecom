import React from 'react'
import { Route, Routes } from 'react-router-dom'
import SellersTable from '../admin/pages/sellers/SellersTable'
import Coupon from '../admin/pages/Coupon/Coupon'
import CouponForm from '../admin/pages/Coupon/CreateCouponForm'
import GridTable from '../admin/pages/Home Page/GridTable'
import ElectronicsTable from '../admin/pages/Home Page/ElectronicsTable'
import ShopByCategoryTable from '../admin/pages/Home Page/ShopByCategoryTable'
import Deal from '../admin/pages/Home Page/Deal'
import CategoryList from '../admin/pages/MenuCategory/CategoryList'
import LocationMaster from '../admin/pages/LocationMaster/LocationMaster'
import TopCategoryMaster from '../customer/pages/Home/TopCategory/TopCategoryMaster'
import GridMaster from '../admin/pages/HomeBanner/GridMaster'

import LogoutHandler from '../admin/components/LogoutHandler'

const AdminRoutes = () => {
  return (
    <Routes>
      <Route index element={<SellersTable />} />
      <Route path="coupon" element={<Coupon />} />
      <Route path="add-coupon" element={<CouponForm />} />
      <Route path="home-grid" element={<GridTable />} />
      <Route path="electronics-category" element={<ElectronicsTable />} />
      <Route path="shop-by-category" element={<ShopByCategoryTable />} />
      <Route path="deals" element={<Deal />} />
      <Route path="menu-categories" element={<CategoryList />} />
      <Route path="location-master" element={<LocationMaster />} />
      <Route path="top-category-master" element={<TopCategoryMaster />} />
      <Route path="home-banner-master" element={<GridMaster />} />
      <Route path="logout" element={<LogoutHandler />} />

      {/* Corrected admin menu routes */}
      
    </Routes>
  );
};


export default AdminRoutes
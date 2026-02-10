import React from "react";
import SellerRoutes from "../../../routes/SellerRoutes";
import Navbar from "../../../admin seller/components/navbar/Navbar";
import SellerDrawerList from "../../components/SideBar/SellerDrawerList"; // Changed import

const SellerDashboard = () => {
  return (
    <div className="min-h-screen">
      <Navbar DrawerList={SellerDrawerList} />

      <section className="lg:flex lg:h-[90vh]">
         <div className="hidden lg:block w-64 border-r border-gray-200 bg-white">
          <SellerDrawerList /> {/* Use the wrapper component */}
        </div>

        <div className="p-10 w-full lg:w-[80%] overflow-y-auto">
          <SellerRoutes />
        </div>
      </section>
    </div>
  );
};

export default SellerDashboard;


import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../Redux Toolkit/Store";


const SellerPrivateRoute = () => {
  const { jwt } = useAppSelector((store) => store.sellerAuth);

  if (!jwt && !localStorage.getItem("jwt")) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
export default SellerPrivateRoute
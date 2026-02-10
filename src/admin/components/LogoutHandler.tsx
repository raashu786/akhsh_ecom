import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { adminLogout } from "../../Redux Toolkit/Admin/AdminAuthSlice";
import { sellerLogout } from "../../Redux Toolkit/Seller/SellerAuthSlice";
import { resetSellerState } from "../../Redux Toolkit/Seller/sellerSlice";
import { resetUserState } from "../../Redux Toolkit/Customer/UserSlice";

const LogoutHandler = () => {

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {

    const role = localStorage.getItem("role");

    if (role === "ROLE_ADMIN") {
      dispatch(adminLogout());
    }

    if (role === "ROLE_SELLER") {
      dispatch(sellerLogout());
      dispatch(resetSellerState());
    }

    // always clear customer profile also
    dispatch(resetUserState());

    // hard redirect
    navigate("/", { replace: true });

  }, [dispatch, navigate]);

  return null;
};

export default LogoutHandler;

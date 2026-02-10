import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { adminLogout } from "../Redux Toolkit/Admin/AdminAuthSlice";
import { sellerLogout } from "../Redux Toolkit/Seller/SellerAuthSlice";
import { resetSellerState } from "../Redux Toolkit/Seller/sellerSlice";
import { resetUserState } from "../Redux Toolkit/Customer/UserSlice";

export const useLogout = () => {

  const dispatch = useDispatch();
  const navigate = useNavigate();

  return () => {

    const role = localStorage.getItem("role");

    if (role === "ROLE_ADMIN") {
      dispatch(adminLogout());
    }

    if (role === "ROLE_SELLER") {
      dispatch(sellerLogout());
      dispatch(resetSellerState());
    }

    dispatch(resetUserState());

    navigate("/", { replace: true });
  };
};

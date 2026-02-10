import {
  configureStore,
  combineReducers,
} from "@reduxjs/toolkit";

import { thunk } from "redux-thunk";
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import sellerSlice from "./Seller/sellerSlice";
import sellerAuthenticationSlice from "./Seller/sellerAuthenticationSlice";
import sellerProductSlice from "./Seller/sellerProductSlice";
import ProductSlice from "./Customer/ProductSlice";
import CartSlice from "./Customer/CartSlice";
import AuthSlice from "./Customer/AuthSlice";
import UserSlice from "./Customer/UserSlice";
import OrderSlice from "./Customer/OrderSlice";
import sellerOrderSlice from "./Seller/sellerOrderSlice";
import payoutSlice from "./Seller/payoutSlice";
import transactionSlice from "./Seller/transactionSlice";
import CouponSlice from "./Customer/CouponSlice";
import AdminCouponSlice from "./Admin/AdminCouponSlice";
import ReviewSlice from "./Customer/ReviewSlice";
import WishlistSlice from "./Customer/WishlistSlice";
import AiChatBotSlice from "./Customer/AiChatBotSlice";
import revenueChartSlice from "./Seller/revenueChartSlice";
import CustomerSlice from "./Customer/Customer/CustomerSlice";
import DealSlice from "./Admin/DealSlice";
import AdminSlice from "./Admin/AdminSlice";
import menuReducer from "./Customer/menuSlice";
import locationReducer from "./Admin/LocationMasterSlice";
import topCategoryReducer from './Admin/TopCategorySlice';
import homeBannerReducer from "./Admin/HomeBannerSlice";
import sellerRegistration from "./Customer/Customer/SellerRegistrationSlice";

import userBusinessLocationSlice from "./Seller/userBusinessLocationSlice";

import sellerAuthReducer from "./Seller/SellerAuthSlice";
import adminAuthReducer from "./Admin/AdminAuthSlice";

const rootReducer = combineReducers({
  
  // customer
  auth: AuthSlice,
  user: UserSlice,
  products: ProductSlice,
  cart: CartSlice,
  orders: OrderSlice,
  coupone: CouponSlice,
  review: ReviewSlice,
  wishlist: WishlistSlice,
  aiChatBot: AiChatBotSlice,
  homePage:CustomerSlice,
  menu: menuReducer, 
    sellerLoginAuth: sellerAuthReducer,
    adminAuth: adminAuthReducer,

  // seller
  sellers: sellerSlice,
  sellerAuth: sellerAuthenticationSlice,
  sellerProduct: sellerProductSlice,
  sellerOrder: sellerOrderSlice,
  payouts: payoutSlice,
  transaction: transactionSlice,
  revenueChart: revenueChartSlice,
  otpSent: sellerSlice,
  otpVerified: sellerSlice,
  userBusinessLocation: userBusinessLocationSlice, 




  // admin
  adminCoupon:AdminCouponSlice,
  adminDeals:DealSlice,
  admin:AdminSlice,
  deal:DealSlice,
  location: locationReducer ,// <-- added location slice
  topCategory: topCategoryReducer, // <-- added location slice
  homeBanner: homeBannerReducer, // ✅ FIXED KEY
  sellerRegistration: sellerRegistration,
});

const store = configureStore({
  reducer: rootReducer,
  // ✅ Only use default middleware (includes thunk) to avoid duplicates
  middleware: (getDefaultMiddleware) => getDefaultMiddleware(),
});
export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof rootReducer>;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default store;

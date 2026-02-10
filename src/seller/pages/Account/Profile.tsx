import React, { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../../Redux Toolkit/Store";
import { fetchSellerProfile, updateSeller } from "../../../Redux Toolkit/Seller/sellerSlice";
import {
  Button,
  Snackbar,
  Alert,
  TextField,
  IconButton,
  CircularProgress,
  Chip,
  Grid,
  Card,
  CardContent,
  Typography,
  InputAdornment
} from "@mui/material";
import {
  Edit,
  Check,
  Close,
  Warning,
  Business,
  Person,
  LocationOn,
  AccountBalanceWallet,
  Phone,
  Email,
  Security,
  Store,
  Badge,
  DocumentScanner,
  CheckCircle,
  PendingActions,
  Error,
  Map
} from "@mui/icons-material";

// Simplified interface based on your API response
interface BusinessDetails {
  businessName?: string;
  businessEmail?: string;
  businessMobile?: string;
  businessAddress?: string;
  logo?: string;
  banner?: string;
  businessType?: string;
  businessPan?: string;
  gstin?: string;
  ownerPan?: string;
  ownerAadhaar?: string;
}

interface BankDetails {
  accountNumber?: string;
  accountHolderName?: string;
  ifscCode?: string;
}

interface PickupAddress {
  id?: number;
  name?: string;
  locality?: string;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  mobile?: string;
  email?: string;
}

// Use this interface or adjust it based on your actual Redux store type
interface SellerProfile {
  id?: number;
  sellerName?: string;
  mobile?: string;
  email?: string;
  businessDetails?: BusinessDetails;
  bankDetails?: BankDetails;
  pickupAddress?: PickupAddress;
  accountStatus?: string;
  mobileVerified?: boolean;
  isEmailVerified?: boolean;
  businessDocumentType?: string;
}

const Profile = () => {
  const { sellers } = useAppSelector((store) => store);
  const dispatch = useAppDispatch();
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");
  
  // Editing states
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [ownerDetails, setOwnerDetails] = useState({
    sellerName: "",
    email: "",
    mobile: "",
    ownerPan: "",
    ownerAadhaar: ""
  });
  
  const [businessDetails, setBusinessDetails] = useState({
    businessName: "",
    businessEmail: "",
    businessMobile: "",
    businessAddress: "",
    logo: "",
    banner: "",
    businessType: "",
    businessPan: "",
    gstin: "",
    businessDocumentType: ""
  });

  const [pickupDetails, setPickupDetails] = useState({
    name: "",
    locality: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
    mobile: "",
    email: ""
  });

  const [bankDetails, setBankDetails] = useState({
    accountNumber: "",
    accountHolderName: "",
    ifscCode: ""
  });

  useEffect(() => {
    const jwt = localStorage.getItem("jwt");
    if (jwt) {
      dispatch(fetchSellerProfile(jwt));
    }
  }, [dispatch]);

  useEffect(() => {
    if (sellers.profile) {
      // Cast to any to bypass TypeScript errors temporarily
      const profile = sellers.profile as any;
      
      setOwnerDetails({
        sellerName: profile?.sellerName || "",
        email: profile?.email || "",
        mobile: profile?.mobile || "",
        ownerPan: profile?.businessDetails?.ownerPan || "",
        ownerAadhaar: profile?.businessDetails?.ownerAadhaar || ""
      });
      
      setBusinessDetails({
        businessName: profile?.businessDetails?.businessName || "",
        businessEmail: profile?.businessDetails?.businessEmail || profile?.email || "",
        businessMobile: profile?.businessDetails?.businessMobile || profile?.mobile || "",
        businessAddress: profile?.businessDetails?.businessAddress || "",
        logo: profile?.businessDetails?.logo || "",
        banner: profile?.businessDetails?.banner || "",
        businessType: profile?.businessDetails?.businessType || "",
        businessPan: profile?.businessDetails?.businessPan || "",
        gstin: profile?.businessDetails?.gstin || "",
        businessDocumentType: profile?.businessDocumentType || ""
      });

      setPickupDetails({
        name: profile?.pickupAddress?.name || "",
        locality: profile?.pickupAddress?.locality || "",
        address: profile?.pickupAddress?.address || "",
        city: profile?.pickupAddress?.city || "",
        state: profile?.pickupAddress?.state || "",
        pinCode: profile?.pickupAddress?.pinCode || "",
        mobile: profile?.pickupAddress?.mobile || "",
        email: profile?.pickupAddress?.email || ""
      });

      setBankDetails({
        accountNumber: profile?.bankDetails?.accountNumber || "",
        accountHolderName: profile?.bankDetails?.accountHolderName || "",
        ifscCode: profile?.bankDetails?.ifscCode || ""
      });
    }
  }, [sellers.profile]);

  const handleEditClick = (section: string) => {
    setEditingSection(section);
  };

  const handleCancelEdit = () => {
    setEditingSection(null);
  };

  const handleSave = async (section: string) => {
    setIsLoading(true);
    try {
      let updateData: any = {};
      
      switch(section) {
        case "owner":
          updateData = {
            sellerName: ownerDetails.sellerName,
            email: ownerDetails.email,
            mobile: ownerDetails.mobile,
            businessDetails: {
              ...(sellers.profile as any)?.businessDetails,
              ownerPan: ownerDetails.ownerPan,
              ownerAadhaar: ownerDetails.ownerAadhaar
            }
          };
          break;
        case "business":
          updateData = {
            businessDetails: {
              businessName: businessDetails.businessName,
              businessEmail: businessDetails.businessEmail,
              businessMobile: businessDetails.businessMobile,
              businessAddress: businessDetails.businessAddress,
              businessType: businessDetails.businessType,
              businessPan: businessDetails.businessPan,
              gstin: businessDetails.gstin
            },
            businessDocumentType: businessDetails.businessDocumentType
          };
          break;
        case "pickup":
          updateData = {
            pickupAddress: pickupDetails
          };
          break;
        case "bank":
          updateData = {
            bankDetails: bankDetails
          };
          break;
      }
      
      dispatch(updateSeller(updateData));
      setSnackbarMessage("Profile updated successfully!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
      setEditingSection(null);
    } catch (error) {
      setSnackbarMessage("Failed to update profile");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = () => {
    const profile = sellers.profile as any;
    switch(profile?.accountStatus) {
      case "PENDING_VERIFICATION":
        return <PendingActions className="text-amber-500" />;
      case "VERIFIED":
        return <CheckCircle className="text-green-500" />;
      case "REJECTED":
        return <Error className="text-red-500" />;
      default:
        return <Warning className="text-gray-500" />;
    }
  };

  const getStatusColor = () => {
    const profile = sellers.profile as any;
    switch(profile?.accountStatus) {
      case "PENDING_VERIFICATION":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "VERIFIED":
        return "bg-green-100 text-green-800 border-green-200";
      case "REJECTED":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  // Cast to any to avoid TypeScript errors
  const profile = sellers.profile as any;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Profile Settings</h1>
            <p className="text-gray-600 mt-1">Manage your account and business information</p>
          </div>
          <div className="flex items-center gap-3">
            <Chip
              icon={getStatusIcon()}
              label={profile?.accountStatus?.replace(/_/g, ' ') || "Unknown"}
              className={`px-3 py-1 border ${getStatusColor()} font-medium`}
            />
            <div className="flex items-center gap-2">
              <Chip
                icon={profile?.mobileVerified ? <CheckCircle className="text-green-500" /> : <Error className="text-red-500" />}
                label={profile?.mobileVerified ? "Mobile Verified" : "Mobile Unverified"}
                className={`px-3 py-1 ${profile?.mobileVerified ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}
                variant="outlined"
                size="small"
              />
              <Chip
                icon={profile?.isEmailVerified ? <CheckCircle className="text-green-500" /> : <Error className="text-red-500" />}
                label={profile?.isEmailVerified ? "Email Verified" : "Email Unverified"}
                className={`px-3 py-1 ${profile?.isEmailVerified ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}
                variant="outlined"
                size="small"
              />
            </div>
          </div>
        </div>
      </div>

      <Grid container spacing={4}>
        {/* Owner Details Section */}
        <Grid item xs={12} md={6}>
          <Card className="h-full border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Person className="text-blue-600" />
                  </div>
                  <div>
                    <Typography variant="h6" className="font-bold text-gray-900">
                      Owner Information
                    </Typography>
                    <Typography variant="body2" className="text-gray-500">
                      Personal details and identification
                    </Typography>
                  </div>
                </div>
                {editingSection !== "owner" && (
                  <IconButton onClick={() => handleEditClick("owner")} className="hover:bg-blue-50">
                    <Edit className="text-blue-600" />
                  </IconButton>
                )}
              </div>

              {editingSection === "owner" ? (
                <div className="space-y-4">
                  <TextField
                    fullWidth
                    label="Full Name"
                    value={ownerDetails.sellerName}
                    onChange={(e) => setOwnerDetails({...ownerDetails, sellerName: e.target.value})}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Person className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={ownerDetails.email}
                    onChange={(e) => setOwnerDetails({...ownerDetails, email: e.target.value})}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email className="text-gray-400" />
                        </InputAdornment>
                      ),
                      endAdornment: profile?.isEmailVerified && (
                        <InputAdornment position="end">
                          <CheckCircle className="text-green-500" />
                        </InputAdornment>
                      )
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Mobile"
                    value={ownerDetails.mobile}
                    onChange={(e) => setOwnerDetails({...ownerDetails, mobile: e.target.value})}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Phone className="text-gray-400" />
                        </InputAdornment>
                      ),
                      endAdornment: profile?.mobileVerified && (
                        <InputAdornment position="end">
                          <CheckCircle className="text-green-500" />
                        </InputAdornment>
                      )
                    }}
                  />
                  <TextField
                    fullWidth
                    label="PAN Card"
                    value={ownerDetails.ownerPan}
                    onChange={(e) => setOwnerDetails({...ownerDetails, ownerPan: e.target.value})}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Badge className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Aadhaar Number"
                    value={ownerDetails.ownerAadhaar}
                    onChange={(e) => setOwnerDetails({...ownerDetails, ownerAadhaar: e.target.value})}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <DocumentScanner className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <div className="flex gap-2 pt-4">
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => handleSave("owner")}
                      disabled={isLoading}
                      startIcon={isLoading ? <CircularProgress size={20} /> : <Check />}
                      className="flex-1"
                    >
                      Save Changes
                    </Button>
                    <Button
                      variant="outlined"
                      color="inherit"
                      onClick={handleCancelEdit}
                      startIcon={<Close />}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600 flex items-center gap-2">
                      <Person className="text-gray-400 w-5 h-5" />
                      Full Name
                    </span>
                    <span className="font-semibold text-gray-900">{ownerDetails.sellerName}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600 flex items-center gap-2">
                      <Email className="text-gray-400 w-5 h-5" />
                      Email
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{ownerDetails.email}</span>
                      {profile?.isEmailVerified && (
                        <CheckCircle className="text-green-500 w-5 h-5" />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600 flex items-center gap-2">
                      <Phone className="text-gray-400 w-5 h-5" />
                      Mobile
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{ownerDetails.mobile}</span>
                      {profile?.mobileVerified && (
                        <CheckCircle className="text-green-500 w-5 h-5" />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600 flex items-center gap-2">
                      <Badge className="text-gray-400 w-5 h-5" />
                      PAN Card
                    </span>
                    <span className="font-semibold text-gray-900">{ownerDetails.ownerPan || "Not provided"}</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-gray-600 flex items-center gap-2">
                      <DocumentScanner className="text-gray-400 w-5 h-5" />
                      Aadhaar Number
                    </span>
                    <span className="font-semibold text-gray-900">{ownerDetails.ownerAadhaar || "Not provided"}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Business Details Section */}
        <Grid item xs={12} md={6}>
          <Card className="h-full border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-50 rounded-lg">
                    <Store className="text-purple-600" />
                  </div>
                  <div>
                    <Typography variant="h6" className="font-bold text-gray-900">
                      Business Details
                    </Typography>
                    <Typography variant="body2" className="text-gray-500">
                      Shop information and documents
                    </Typography>
                  </div>
                </div>
                {editingSection !== "business" && (
                  <IconButton onClick={() => handleEditClick("business")} className="hover:bg-purple-50">
                    <Edit className="text-purple-600" />
                  </IconButton>
                )}
              </div>

              {editingSection === "business" ? (
                <div className="space-y-4">
                  <TextField
                    fullWidth
                    label="Business Name"
                    value={businessDetails.businessName}
                    onChange={(e) => setBusinessDetails({...businessDetails, businessName: e.target.value})}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Business className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Business Email"
                    type="email"
                    value={businessDetails.businessEmail}
                    onChange={(e) => setBusinessDetails({...businessDetails, businessEmail: e.target.value})}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Business Mobile"
                    value={businessDetails.businessMobile}
                    onChange={(e) => setBusinessDetails({...businessDetails, businessMobile: e.target.value})}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Phone className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Business Address"
                    multiline
                    rows={2}
                    value={businessDetails.businessAddress}
                    onChange={(e) => setBusinessDetails({...businessDetails, businessAddress: e.target.value})}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LocationOn className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <TextField
                      fullWidth
                      label="GSTIN"
                      value={businessDetails.gstin}
                      onChange={(e) => setBusinessDetails({...businessDetails, gstin: e.target.value})}
                      placeholder="Enter GSTIN"
                    />
                    <TextField
                      fullWidth
                      label="Business Type"
                      value={businessDetails.businessType}
                      onChange={(e) => setBusinessDetails({...businessDetails, businessType: e.target.value})}
                      placeholder="HOUSEHOLD"
                    />
                  </div>
                  <div className="flex gap-2 pt-4">
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => handleSave("business")}
                      disabled={isLoading}
                      startIcon={isLoading ? <CircularProgress size={20} /> : <Check />}
                      className="flex-1"
                    >
                      Save Changes
                    </Button>
                    <Button
                      variant="outlined"
                      color="inherit"
                      onClick={handleCancelEdit}
                      startIcon={<Close />}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600 flex items-center gap-2">
                      <Store className="text-gray-400 w-5 h-5" />
                      Business Name
                    </span>
                    <span className="font-semibold text-gray-900">{businessDetails.businessName}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600 flex items-center gap-2">
                      <Email className="text-gray-400 w-5 h-5" />
                      Business Email
                    </span>
                    <span className="font-semibold text-gray-900">{businessDetails.businessEmail}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600 flex items-center gap-2">
                      <Phone className="text-gray-400 w-5 h-5" />
                      Business Mobile
                    </span>
                    <span className="font-semibold text-gray-900">{businessDetails.businessMobile}</span>
                  </div>
                  <div className="py-2 border-b border-gray-100">
                    <div className="flex items-start gap-2 mb-2">
                      <LocationOn className="text-gray-400 w-5 h-5 mt-1 flex-shrink-0" />
                      <div className="flex-1">
                        <span className="text-gray-600 block mb-1">Business Address</span>
                        <span className="font-semibold text-gray-900 text-sm">{businessDetails.businessAddress}</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 py-2">
                    <div>
                      <span className="text-gray-600 text-sm block mb-1">GSTIN</span>
                      <span className="font-semibold text-gray-900">{businessDetails.gstin || "Not provided"}</span>
                    </div>
                    <div>
                      <span className="text-gray-600 text-sm block mb-1">Business Type</span>
                      <Chip
                        label={businessDetails.businessType || "Not set"}
                        size="small"
                        className="bg-blue-50 text-blue-700"
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Pickup Address Section */}
        <Grid item xs={12} md={6}>
          <Card className="h-full border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 rounded-lg">
                    <Map className="text-green-600" />
                  </div>
                  <div>
                    <Typography variant="h6" className="font-bold text-gray-900">
                      Pickup Address
                    </Typography>
                    <Typography variant="body2" className="text-gray-500">
                      Where orders will be picked from
                    </Typography>
                  </div>
                </div>
                {editingSection !== "pickup" && (
                  <IconButton onClick={() => handleEditClick("pickup")} className="hover:bg-green-50">
                    <Edit className="text-green-600" />
                  </IconButton>
                )}
              </div>

              {editingSection === "pickup" ? (
                <div className="space-y-4">
                  <TextField
                    fullWidth
                    label="Contact Name"
                    value={pickupDetails.name}
                    onChange={(e) => setPickupDetails({...pickupDetails, name: e.target.value})}
                  />
                  <TextField
                    fullWidth
                    label="Locality/Area"
                    value={pickupDetails.locality}
                    onChange={(e) => setPickupDetails({...pickupDetails, locality: e.target.value})}
                  />
                  <TextField
                    fullWidth
                    label="Complete Address"
                    multiline
                    rows={2}
                    value={pickupDetails.address}
                    onChange={(e) => setPickupDetails({...pickupDetails, address: e.target.value})}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <TextField
                      fullWidth
                      label="City"
                      value={pickupDetails.city}
                      onChange={(e) => setPickupDetails({...pickupDetails, city: e.target.value})}
                    />
                    <TextField
                      fullWidth
                      label="State"
                      value={pickupDetails.state}
                      onChange={(e) => setPickupDetails({...pickupDetails, state: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <TextField
                      fullWidth
                      label="PIN Code"
                      value={pickupDetails.pinCode}
                      onChange={(e) => setPickupDetails({...pickupDetails, pinCode: e.target.value})}
                    />
                    <TextField
                      fullWidth
                      label="Mobile"
                      value={pickupDetails.mobile}
                      onChange={(e) => setPickupDetails({...pickupDetails, mobile: e.target.value})}
                    />
                  </div>
                  <div className="flex gap-2 pt-4">
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => handleSave("pickup")}
                      disabled={isLoading}
                      startIcon={isLoading ? <CircularProgress size={20} /> : <Check />}
                      className="flex-1"
                    >
                      Save Changes
                    </Button>
                    <Button
                      variant="outlined"
                      color="inherit"
                      onClick={handleCancelEdit}
                      startIcon={<Close />}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Contact Name</span>
                    <span className="font-semibold text-gray-900">{pickupDetails.name}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Locality</span>
                    <span className="font-semibold text-gray-900">{pickupDetails.locality}</span>
                  </div>
                  <div className="py-2 border-b border-gray-100">
                    <span className="text-gray-600 block mb-2">Complete Address</span>
                    <span className="font-semibold text-gray-900 text-sm">{pickupDetails.address}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 py-2 border-b border-gray-100">
                    <div>
                      <span className="text-gray-600 text-sm block mb-1">City</span>
                      <span className="font-semibold text-gray-900">{pickupDetails.city}</span>
                    </div>
                    <div>
                      <span className="text-gray-600 text-sm block mb-1">State</span>
                      <span className="font-semibold text-gray-900">{pickupDetails.state}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 py-2">
                    <div>
                      <span className="text-gray-600 text-sm block mb-1">PIN Code</span>
                      <span className="font-semibold text-gray-900">{pickupDetails.pinCode}</span>
                    </div>
                    <div>
                      <span className="text-gray-600 text-sm block mb-1">Mobile</span>
                      <span className="font-semibold text-gray-900">{pickupDetails.mobile}</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Bank Details Section */}
        <Grid item xs={12} md={6}>
          <Card className="h-full border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-50 rounded-lg">
                    <AccountBalanceWallet className="text-amber-600" />
                  </div>
                  <div>
                    <Typography variant="h6" className="font-bold text-gray-900">
                      Bank Details
                    </Typography>
                    <Typography variant="body2" className="text-gray-500">
                      Account information for payments
                    </Typography>
                  </div>
                </div>
                {editingSection !== "bank" && (
                  <IconButton onClick={() => handleEditClick("bank")} className="hover:bg-amber-50">
                    <Edit className="text-amber-600" />
                  </IconButton>
                )}
              </div>

              {editingSection === "bank" ? (
                <div className="space-y-4">
                  <TextField
                    fullWidth
                    label="Account Holder Name"
                    value={bankDetails.accountHolderName}
                    onChange={(e) => setBankDetails({...bankDetails, accountHolderName: e.target.value})}
                  />
                  <TextField
                    fullWidth
                    label="Account Number"
                    value={bankDetails.accountNumber}
                    onChange={(e) => setBankDetails({...bankDetails, accountNumber: e.target.value})}
                  />
                  <TextField
                    fullWidth
                    label="IFSC Code"
                    value={bankDetails.ifscCode}
                    onChange={(e) => setBankDetails({...bankDetails, ifscCode: e.target.value})}
                  />
                  <div className="flex gap-2 pt-4">
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => handleSave("bank")}
                      disabled={isLoading}
                      startIcon={isLoading ? <CircularProgress size={20} /> : <Check />}
                      className="flex-1"
                    >
                      Save Changes
                    </Button>
                    <Button
                      variant="outlined"
                      color="inherit"
                      onClick={handleCancelEdit}
                      startIcon={<Close />}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Account Holder</span>
                    <span className="font-semibold text-gray-900">{bankDetails.accountHolderName}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Account Number</span>
                    <span className="font-semibold text-gray-900">{bankDetails.accountNumber}</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-gray-600">IFSC Code</span>
                    <span className="font-semibold text-gray-900">{bankDetails.ifscCode}</span>
                  </div>
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center gap-2 text-blue-700">
                      <Security className="w-4 h-4" />
                      <span className="text-sm font-medium">Bank details are securely encrypted</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbarSeverity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default Profile;
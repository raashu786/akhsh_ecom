import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  Box,
  TextField,
  Typography,
  Grid,
  Paper,
  Chip,
  IconButton,
  Button,
  CircularProgress,
  Alert,
  InputAdornment,
  Autocomplete,
  Collapse,
  Tooltip,
  Fade,
  Slide,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Avatar,
} from "@mui/material";
import {
  LocationOn as LocationIcon,
  MyLocation as MyLocationIcon,
  AddLocation as AddLocationIcon,
  Map as MapIcon,
  ExpandMore as ExpandMoreIcon,
  PinDrop as PinDropIcon,
  Navigation as NavigationIcon,
  Business as BusinessIcon,
  Done as DoneIcon,
  Close as CloseIcon,
  Verified as VerifiedIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Error as ErrorIcon,
  CheckCircle as CheckCircleIcon,
  Flag as FlagIcon,
  Terrain as TerrainIcon,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { useAppDispatch, useAppSelector } from "../../../Redux Toolkit/Store";
import {
  fetchCountries,
  fetchStates,
  fetchDistricts,
  fetchCities,
  requestNewLocation,
} from "../../../Redux Toolkit/Seller/userBusinessLocationSlice";
import { LoadScript, GoogleMap, Marker, InfoWindow } from "@react-google-maps/api";
import { fetchAddressFromCoords } from "../../util/geocodeUtils";


const libraries: ("places")[] = ["places"];

const mapContainerStyle = {
  height: "300px",
  width: "100%",
  borderRadius: "12px"
};

interface LocationOption {
  id: number;
  name: string;
  latitude?: number;
  longitude?: number;
}

interface BusinessLocation {
  countryId?: number;
  stateId?: number;
  districtId?: number;
  cityId?: number;
  businessAddress?: string;
  locality?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
}

interface BecomeSellerFormStep3Props {
  formik: any;
  setTaxVerifiedGlobal: (value: boolean) => void;
}

// Draggable Map Component
interface DraggableMapProps {
  onLocationChange: (latlng: { lat: number; lng: number }, fullAddress: string) => void;
  visible?: boolean;
}

const DraggableMap: React.FC<DraggableMapProps> = ({ onLocationChange, visible = true }) => {
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [address, setAddress] = useState("");
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [shouldRender, setShouldRender] = useState(false);
  const [isInfoWindowOpen, setIsInfoWindowOpen] = useState(false);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setShouldRender(true);
    }
  }, [visible]);

  const updateLocation = async (latlng: { lat: number; lng: number }) => {
    setPosition(latlng);
    if (map) {
      map.panTo(latlng);
    }
    try {
      const res = await fetchAddressFromCoords(latlng.lat, latlng.lng);
      setAddress(res.display_name);
      onLocationChange(latlng, res.display_name);
    } catch (error) {
      console.error("Failed to fetch address:", error);
      setAddress("Address not available");
      onLocationChange(latlng, "Address not available");
    }
  };

  const handleMapLoad = (map: google.maps.Map) => {
    setMap(map);
    
    // Get current location
    if (navigator.geolocation) {
      setIsLoadingLocation(true);
      setLocationError(null);
      
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsLoadingLocation(false);
          const latlng = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
          updateLocation(latlng);
        },
        (error) => {
          setIsLoadingLocation(false);
          console.error("Geolocation error:", error);
          
          let errorMessage = "Unable to get your location. ";
          switch(error.code) {
            case error.PERMISSION_DENIED:
              errorMessage += "Please allow location access in your browser settings.";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage += "Location information is unavailable.";
              break;
            case error.TIMEOUT:
              errorMessage += "Location request timed out.";
              break;
            default:
              errorMessage += "An unknown error occurred.";
          }
          
          setLocationError(errorMessage);
          
          // Default to a central location if geolocation fails
          const defaultLocation = { lat: 20.5937, lng: 78.9629 };
          updateLocation(defaultLocation);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    } else {
      // Browser doesn't support Geolocation
      setLocationError("Geolocation is not supported by your browser.");
      const defaultLocation = { lat: 20.5937, lng: 78.9629 };
      updateLocation(defaultLocation);
    }
  };

  const handleMarkerDragEnd = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const latlng = { lat: e.latLng.lat(), lng: e.latLng.lng() };
      updateLocation(latlng);
    }
  };

  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const latlng = { lat: e.latLng.lat(), lng: e.latLng.lng() };
      updateLocation(latlng);
    }
  };

  if (!shouldRender) return null;

  return (
    <LoadScript
      googleMapsApiKey="AIzaSyDFpCBiS0HtSA4AaTpfr_6f41O6ljKRi_M"
      libraries={libraries}
    >
      <div style={{ position: 'relative' }}>
        {isLoadingLocation && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.7)',
              zIndex: 1000,
              borderRadius: '0px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
            }}
          >
            <Box sx={{ textAlign: 'center', p: 3 }}>
              <CircularProgress />
              <Typography variant="body2" sx={{ mt: 2 }}>
                Detecting your location...
              </Typography>
            </Box>
          </Box>
        )}
        
        {locationError && (
          <Box
            sx={{
              position: 'absolute',
              top: 10,
              left: 10,
              right: 10,
              backgroundColor: 'warning.main',
              color: 'warning.contrastText',
              padding: '8px 12px',
              borderRadius: '0px',
              zIndex: 1000,
              fontSize: '0.75rem',
            }}
          >
            <Typography variant="caption">{locationError}</Typography>
          </Box>
        )}
        
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          zoom={15}
          center={position || { lat: 20.5937, lng: 78.9629 }}
          onLoad={handleMapLoad}
          onClick={handleMapClick}
          options={{
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: false,
          }}
        >
          {position && (
            <Marker
              position={position}
              draggable={true}
              onDragEnd={handleMarkerDragEnd}
              onMouseDown={() => setIsInfoWindowOpen(true)}
              onMouseUp={() => setIsInfoWindowOpen(false)}
              onLoad={(marker) => {
                markerRef.current = marker;
              }}
            >
              {isInfoWindowOpen && (
                <InfoWindow onCloseClick={() => setIsInfoWindowOpen(false)}>
                  <div>
                    <p>{address || <CircularProgress size={16} />}</p>
                    <small>
                      {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
                    </small>
                  </div>
                </InfoWindow>
              )}
            </Marker>
          )}
        </GoogleMap>
      </div>
    </LoadScript>
  );
};

const BecomeSellerFormStep3: React.FC<BecomeSellerFormStep3Props> = ({
  formik,
  setTaxVerifiedGlobal,
}) => {
  const dispatch = useAppDispatch();
  const { countries, states, districts, cities, loading, error, requestSuccess } = useAppSelector(
    (state) => state.userBusinessLocation
  );

  // State for controlling dropdown open/close
  const [districtOpen, setDistrictOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  
  // Other state
  const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [addressFromMap, setAddressFromMap] = useState("");
  const [isMapLoading, setIsMapLoading] = useState(false);
  const [isAddingDistrict, setIsAddingDistrict] = useState(false);
  const [isAddingCity, setIsAddingCity] = useState(false);
  const [newDistrictName, setNewDistrictName] = useState("");
  const [newCityName, setNewCityName] = useState("");
  const [showRequirements, setShowRequirements] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showDistrictHelper, setShowDistrictHelper] = useState(false);
  const [showCityHelper, setShowCityHelper] = useState(false);
  const [pendingDistrictRequestId, setPendingDistrictRequestId] = useState<number | null>(null);
  const [localPendingDistricts, setLocalPendingDistricts] = useState<LocationOption[]>([]);
  const [localPendingCities, setLocalPendingCities] = useState<LocationOption[]>([]);



  // Initialize businessLocation
  useEffect(() => {
    if (!formik.values.businessLocation) {
      formik.setFieldValue("businessLocation", {
        businessAddress: "",
        locality: "",
        pincode: "",
        latitude: null,
        longitude: null,
        countryId: 101, // India
        stateId: "",
        districtId: "",
        cityId: "",
      });
    }
  }, []);

  // Fetch countries on mount
  useEffect(() => {
    dispatch(fetchCountries());
  }, [dispatch]);

  // Handle country selection
  useEffect(() => {
    if (formik.values.businessLocation?.countryId) {
      dispatch(fetchStates(formik.values.businessLocation.countryId));
    }
  }, [formik.values.businessLocation?.countryId, dispatch]);

  // Handle state selection
  useEffect(() => {
    if (formik.values.businessLocation?.stateId) {
      dispatch(fetchDistricts(formik.values.businessLocation.stateId));
    }
  }, [formik.values.businessLocation?.stateId, dispatch]);

  // Handle district selection
  useEffect(() => {
    if (formik.values.businessLocation?.districtId) {
      dispatch(fetchCities(formik.values.businessLocation.districtId));
    }
  }, [formik.values.businessLocation?.districtId, dispatch]);

  // Handle map location selection
  const handleLocationChange = useCallback((latlng: { lat: number; lng: number }, address: string) => {
    setSelectedCoords(latlng);
    setAddressFromMap(address);
    
    // Auto-fill business address from map
    formik.setFieldValue("businessLocation.latitude", latlng.lat);
    formik.setFieldValue("businessLocation.longitude", latlng.lng);
    formik.setFieldValue("businessLocation.businessAddress", address);
  }, [formik]);

  // Auto-detect location
  const detectLocation = useCallback(() => {
    setIsMapLoading(true);
    setExpanded(true);
  }, []);

  // Add new district
  const handleAddDistrict = () => {
  if (!newDistrictName.trim() || !formik.values.businessLocation?.stateId) return;

  const payload = {
    name: newDistrictName.trim(),
    level: 3,
    parentId: formik.values.businessLocation.stateId,
    latitude: selectedCoords?.lat || 0,
    longitude: selectedCoords?.lng || 0,
  };

  dispatch(requestNewLocation(payload))
  .unwrap()
  .then((res) => {

  const tempOption = {
    id: res.id,
    name: res.name,
  };

  setLocalPendingDistricts(prev => [...prev, tempOption]);

  setPendingDistrictRequestId(res.id);

  // ✅ auto select new district
  formik.setFieldValue("businessLocation.districtId", res.id);

  setNewDistrictName("");
  setIsAddingDistrict(false);
  setShowDistrictHelper(false);
})

  .catch((err) => {
    console.error("District request failed:", err);
  });

};


  // Add new city
  const handleAddCity = () => {
  if (!newCityName.trim()) return;

  const payload: any = {
    name: newCityName.trim(),
    level: 4,
    latitude: selectedCoords?.lat || 0,
    longitude: selectedCoords?.lng || 0,
  };

  // normal approved district selected
  // ✅ if district was just created (pending)
if (pendingDistrictRequestId) {
  payload.parentRequestId = pendingDistrictRequestId;
}
// ✅ approved district from master
else if (formik.values.businessLocation?.districtId) {
  payload.parentId = formik.values.businessLocation.districtId;
}
else {
  return;
}


  dispatch(requestNewLocation(payload))
  .unwrap()
 .then((res) => {

  const tempCity = {
    id: res.id,
    name: res.name,
  };

  setLocalPendingCities(prev => [...prev, tempCity]);

  // ✅ auto select new city
  formik.setFieldValue("businessLocation.cityId", res.id);
  setNewCityName("");
  setIsAddingCity(false);
  setShowCityHelper(false);
})

  .catch((err) => {
    console.error("City request failed:", err);
  });

};


  // Check if all required fields are complete
  const areAllFieldsComplete = () => {
    const location = formik.values.businessLocation as BusinessLocation;
    
    const requiredFields = [
      "businessAddress",
      "locality",
      "pincode",
      "countryId",
      "stateId",
      "districtId",
      "cityId",
    ];

    return requiredFields.every((field) => {
      const value = location?.[field as keyof BusinessLocation];
      return value !== undefined && value !== null && value !== "";
    }) && !formik.errors.businessLocation;
  };

  // Update parent component about verification status
  useEffect(() => {
    const isComplete = areAllFieldsComplete();
    setTaxVerifiedGlobal(isComplete);
  }, [formik.values.businessLocation, formik.errors.businessLocation, setTaxVerifiedGlobal]);

  // Filter options based on search
  const filterOptions = (options: LocationOption[], inputValue: string) => {
    return options.filter(option =>
      option.name.toLowerCase().includes(inputValue.toLowerCase())
    );
  };

  const getFieldStatus = (fieldName: string) => {
    const touched = formik.touched.businessLocation?.[fieldName];
    const error = formik.errors.businessLocation?.[fieldName];
    const value = formik.values.businessLocation?.[fieldName];
    
    if (touched && error) return { valid: false, icon: <ErrorIcon color="error" fontSize="small" /> };
    if (value && !error) return { valid: true, icon: <CheckCircleIcon color="success" fontSize="small" /> };
    return { valid: null, icon: null };
  };

  // Truncate long text for display
  const truncateText = (text: string, maxLength: number = 30) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  // Handle Add District button click
  const handleAddDistrictClick = () => {
    setIsAddingDistrict(true);
    setDistrictOpen(false);
  };

  // Handle Add City button click
  const handleAddCityClick = () => {
    setIsAddingCity(true);
    setCityOpen(false);
  };

  // Tooltip wrapper for disabled buttons
  const TooltipWrapper = ({ children, title, disabled }: { 
    children: React.ReactElement; 
    title: string;
    disabled?: boolean;
  }) => {
    if (disabled) {
      return (
        <Tooltip title={title}>
          <span>{children}</span>
        </Tooltip>
      );
    }
    return (
      <Tooltip title={title}>
        {children}
      </Tooltip>
    );
  };

  return (
    <Box>
    
      {/* Location Hierarchy */}
<Paper 
  elevation={0} 
  sx={{ 
    p: 3, 
    mb: 3, 
    border: "1px solid", 
    borderColor: "divider", 
    borderRadius: 2,
    boxShadow: 0,
    position: "relative", 
    overflow: "visible",

    "& .MuiOutlinedInput-root": {
      borderRadius: 1,
      "& fieldset": {
        borderWidth: "0.5px",
      },
      "&:hover fieldset": {
        borderWidth: "0.5px",
      },
      "&.Mui-focused fieldset": {
        borderWidth: "0.5px",
      },
    },
    "& .MuiFormLabel-root": {
      fontSize: '0.875rem',
    },
    "& .MuiInputBase-input": {
      fontSize: '0.875rem',
    },
  }}
>
  <Grid container spacing={2}>
    {/* Country with Search */}
    <Grid item xs={12} sm={6}>
      <Box sx={{ position: "relative" }}>
        <Autocomplete
          options={countries}
          getOptionLabel={(option) => option.name}
          filterOptions={(options, params) => filterOptions(options, params.inputValue)}
          value={countries.find(c => c.id === formik.values.businessLocation?.countryId) || null}
          onChange={(_, newValue) => {
            formik.setFieldValue("businessLocation.countryId", newValue?.id || "");
            formik.setFieldValue("businessLocation.city", newValue?.name || ""); // Add this
            formik.setFieldValue("businessLocation.stateId", "");
            formik.setFieldValue("businessLocation.districtId", "");
            formik.setFieldValue("businessLocation.cityId", "");
            setIsAddingDistrict(false);
            setIsAddingCity(false);
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Country *"
              error={formik.touched.businessLocation?.countryId && Boolean(formik.errors.businessLocation?.countryId)}
              helperText={formik.touched.businessLocation?.countryId && formik.errors.businessLocation?.countryId}
              disabled={loading}
              size="small"
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <InputAdornment position="start">
                    <Avatar sx={{ bgcolor: alpha("#4caf50", 0.1), color: "#4caf50", width: 30, height: 30 }}>
                      <FlagIcon fontSize="small" color="warning" />
                    </Avatar>
                  </InputAdornment>
                ),
                endAdornment: (
                  <>
                    {loading && <CircularProgress size={20} />}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
            />
          )}
          renderOption={(props, option) => (
            <li {...props}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <FlagIcon sx={{ color: "primary.main", fontSize: 16 }} />
                <Typography variant="body2" title={option.name} sx={{ fontSize: '0.875rem' }}>
                  {truncateText(option.name)}
                </Typography>
              </Box>
            </li>
          )}
        />
        {/* Country Status Icon - positioned to the right of the field */}
        <Box sx={{ 
          position: "absolute", 
          right: -15, 
          top: "50%", 
          transform: "translateY(-50%)",
          display: "flex",
          alignItems: "center",
          height: "100%"
        }}>
          {getFieldStatus("countryId").icon}
        </Box>
      </Box>
    </Grid>

    {/* State with Search */}
    <Grid item xs={12} sm={6}>
      <Box sx={{ position: "relative" }}>
        <Autocomplete
          options={states}
          getOptionLabel={(option) => option.name}
          filterOptions={(options, params) => filterOptions(options, params.inputValue)}
          value={states.find(s => s.id === formik.values.businessLocation?.stateId) || null}
          onChange={(_, newValue) => {
            formik.setFieldValue("businessLocation.stateId", newValue?.id || "");
            formik.setFieldValue("businessLocation.state", newValue?.name || ""); // Add this
            formik.setFieldValue("businessLocation.districtId", "");
            formik.setFieldValue("businessLocation.cityId", "");
            setIsAddingDistrict(false);
            setIsAddingCity(false);
            setShowDistrictHelper(true);
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="State *"
              error={formik.touched.businessLocation?.stateId && Boolean(formik.errors.businessLocation?.stateId)}
              helperText={formik.touched.businessLocation?.stateId && formik.errors.businessLocation?.stateId}
              disabled={!formik.values.businessLocation?.countryId || loading} // Fixed: Disabled when country not selected
              size="small"
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <InputAdornment position="start">
                    <Avatar sx={{ bgcolor: alpha("#4caf50", 0.1), color: "#4caf50", width: 30, height: 30 }}>
                      <TerrainIcon fontSize="small" color="primary" />
                    </Avatar>
                  </InputAdornment>
                ),
                endAdornment: (
                  <>
                    {loading && <CircularProgress size={20} />}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
            />
          )}
          renderOption={(props, option) => (
            <li {...props}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TerrainIcon sx={{ color: "success.main", fontSize: 14 }} />
                <Typography variant="body2" title={option.name} sx={{ fontSize: '0.77rem' }}>
                  {truncateText(option.name)}
                </Typography>
              </Box>
            </li>
          )}
        />
        {/* State Status Icon - positioned to the right of the field */}
        <Box sx={{ 
          position: "absolute", 
          right: -15, 
          top: "50%", 
          transform: "translateY(-50%)",
          display: "flex",
          alignItems: "center",
          height: "100%"
        }}>
          {getFieldStatus("stateId").icon}
        </Box>
      </Box>
    </Grid>

    {/* District with Search */}
    <Grid item xs={12} sm={6}>
      <Box sx={{ position: "relative" }}>
        <Autocomplete
          open={districtOpen && !isAddingDistrict}
          onOpen={() => {
            if (!isAddingDistrict) {
              setDistrictOpen(true);
            }
          }}
          onClose={() => {
            setDistrictOpen(false);
          }}
          options={[...districts, ...localPendingDistricts]}

          getOptionLabel={(option) => option.name}
          filterOptions={(options, params) => filterOptions(options, params.inputValue)}
         value={[...districts, ...localPendingDistricts]
  .find(d => d.id === formik.values.businessLocation?.districtId) || null}

          onChange={(_, newValue) => {
            formik.setFieldValue("businessLocation.districtId", newValue?.id || "");
             formik.setFieldValue("businessLocation.state", newValue?.name || ""); // Add this
            formik.setFieldValue("businessLocation.cityId", "");
            setIsAddingDistrict(false);
            setIsAddingCity(false);
            setShowCityHelper(true);
            setDistrictOpen(false);
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="District *"
              error={formik.touched.businessLocation?.districtId && Boolean(formik.errors.businessLocation?.districtId)}
              helperText={formik.touched.businessLocation?.districtId && formik.errors.businessLocation?.districtId}
              disabled={!formik.values.businessLocation?.stateId || loading} // Fixed: Disabled when state not selected
              size="small"
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <InputAdornment position="start">
                    <Avatar sx={{ bgcolor: alpha("#4caf50", 0.1), color: "#4caf50", width: 30, height: 30 }}>
                      <PinDropIcon fontSize="small" color="error" />
                    </Avatar>
                  </InputAdornment>
                ),
                endAdornment: (
                  <>
                    {loading && <CircularProgress size={20} />}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
            />
          )}
          renderOption={(props, option) => (
            <li {...props}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PinDropIcon sx={{ color: "warning.main", fontSize: 16 }} />
                <Typography variant="body2" title={option.name} sx={{ fontSize: '0.875rem' }}>
                  {truncateText(option.name)}
                </Typography>
              </Box>
            </li>
          )}
          noOptionsText={
            formik.values.businessLocation?.stateId ? (
             <Box sx={{ p: 1 }}>
                <Typography variant="body2" sx={{ mb: 1, fontSize: '0.875rem' }}>
                  No districts found
                </Typography>
                <Button
                  size="small"
                  startIcon={<AddLocationIcon />}
                  onClick={handleAddDistrictClick}
                  variant="outlined"
                  sx={{ fontSize: '0.75rem' }}
                >
                  Add District
                </Button>
                
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', fontSize: '0.75rem' }}>
                  If your district is not in the list, add it here
                </Typography>
              </Box>
            ) : (
              <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                Select state first
              </Typography>
            )
          }
        />
        {/* District Status Icon - positioned to the right of the field */}
        <Box sx={{ 
          position: "absolute", 
          right: -15, 
          top: "50%", 
          transform: "translateY(-50%)",
          display: "flex",
          alignItems: "center",
          height: "100%"
        }}>
          {getFieldStatus("districtId").icon}
        </Box>
      </Box>
      
      {/* Add District Input - Modified with icons below */}
      <Slide direction="up" in={isAddingDistrict} mountOnEnter unmountOnExit>
        <Box sx={{ 
          mt: 2, 
          p: 2, 
          border: '1px dashed', 
          borderColor: 'primary.main', 
          borderRadius: 1,
          position: "relative"
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <InfoIcon color="info" fontSize="small" />
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              Add new district for {states.find(s => s.id === formik.values.businessLocation?.stateId)?.name || "selected state"}
            </Typography>
          </Box>
          <Box sx={{ 
            display: "flex", 
            justifyContent: "flex-end", 
            gap: 1, 
            mt: 1,
            position: "absolute",
            right: 0,
            bottom: -40
          }}>
           <Tooltip title="Cancel">
              <IconButton
                size="small"
                onClick={() => {
                  setIsAddingDistrict(false);
                  setNewDistrictName("");
                }}
                sx={{
                  bgcolor: "error.main",
                  color: "#fff",
                  "&:hover": {
                    bgcolor: "error.dark",
                  },
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Save District">
              <IconButton
                size="small"
                onClick={handleAddDistrict}
                disabled={!newDistrictName.trim()}
                sx={{
                  bgcolor: "success.main",
                  color: "#fff",
                  "&:hover": {
                    bgcolor: "success.dark",
                  },
                  "&.Mui-disabled": {
                    bgcolor: "action.disabledBackground",
                    color: "action.disabled",
                  },
                }}
              >
                <DoneIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
          <TextField
            fullWidth
            size="small"
            label="District Name *"
            value={newDistrictName}
            onChange={(e) => setNewDistrictName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddDistrict()}
            InputProps={{
              sx: { fontSize: '0.875rem' },
            }}
            InputLabelProps={{ sx: { fontSize: '0.875rem' } }}
          />
          
          <Typography variant="caption" color="text.secondary" sx={{ mt: 3, display: 'block', fontSize: '0.75rem' }}>
           <CheckCircleIcon color="warning" fontSize="small" /> Your district will be available after admin approval
          </Typography>
        </Box>
      </Slide>
    </Grid>

    {/* City with Search */}
    <Grid item xs={12} sm={6}>
      <Box sx={{ position: "relative" }}>
        <Autocomplete
          open={cityOpen && !isAddingCity}
          onOpen={() => {
            if (!isAddingCity) {
              setCityOpen(true);
            }
          }}
          onClose={() => {
            setCityOpen(false);
          }}
          options={[...cities, ...localPendingCities]}

          getOptionLabel={(option) => option.name}
          filterOptions={(options, params) => filterOptions(options, params.inputValue)}
          value={[...cities, ...localPendingCities]
  .find(c => c.id === formik.values.businessLocation?.cityId) || null}

          onChange={(_, newValue) => {
            formik.setFieldValue("businessLocation.cityId", newValue?.id || "");
            setIsAddingCity(false);
            setCityOpen(false);
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="City *"
              error={formik.touched.businessLocation?.cityId && Boolean(formik.errors.businessLocation?.cityId)}
              helperText={formik.touched.businessLocation?.cityId && formik.errors.businessLocation?.cityId}
              disabled={
  (!formik.values.businessLocation?.districtId && !pendingDistrictRequestId) || loading
}
 // Fixed: Disabled when district not selected
              size="small"
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <InputAdornment position="start">
                    <Avatar sx={{ bgcolor: alpha("#4caf50", 0.1), color: "#4caf50", width: 30, height: 30 }}>
                      <NavigationIcon fontSize="small" color="primary" />
                    </Avatar>
                  </InputAdornment>
                ),
                endAdornment: (
                  <>
                    {loading && <CircularProgress size={20} />}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
            />
          )}
          renderOption={(props, option) => (
            <li {...props}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <NavigationIcon sx={{ color: "info.main", fontSize: 16 }} />
                <Typography variant="body2" title={option.name} sx={{ fontSize: '0.875rem' }}>
                  {truncateText(option.name)}
                </Typography>
              </Box>
            </li>
          )}
          noOptionsText={
            (formik.values.businessLocation?.districtId || pendingDistrictRequestId) ?
 (
              <Box sx={{ p: 1 }}>
                <Typography variant="body2" sx={{ mb: 1, fontSize: '0.875rem' }}>
                  No cities found
                </Typography>
                <Button
                  size="small"
                  startIcon={<AddLocationIcon />}
                  onClick={handleAddCityClick}
                  variant="outlined"
                  sx={{ fontSize: '0.75rem' }}
                >
                  Add Your City
                </Button>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', fontSize: '0.75rem' }}>
                  If your city is not in the list, add it here
                </Typography>
              </Box>
            ) : (
              <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                Select district first
              </Typography>
            )
          }
        />
        {/* City Status Icon - positioned to the right of the field */}
        <Box sx={{ 
          position: "absolute", 
          right: -15, 
          top: "50%", 
          transform: "translateY(-50%)",
          display: "flex",
          alignItems: "center",
          height: "100%"
        }}>
          {getFieldStatus("cityId").icon}
        </Box>
      </Box>
      
      {/* Add City Input - Modified with icons below */}
      <Slide direction="up" in={isAddingCity} mountOnEnter unmountOnExit>
        <Box sx={{ 
          mt: 2, 
          p: 2, 
          border: '1px dashed', 
          borderColor: 'primary.main', 
          borderRadius: 1,
          position: "relative"
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <InfoIcon color="info" fontSize="small" />
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              Add new city for {districts.find((d: { id: any; }) => d.id === formik.values.businessLocation?.districtId)?.name || "selected district"}
            </Typography>
          </Box>
          <TextField
            fullWidth
            size="small"
            label="New City Name *"
            value={newCityName}
            onChange={(e) => setNewCityName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddCity()}
            InputProps={{
              sx: { fontSize: '0.875rem' },
            }}
            InputLabelProps={{ sx: { fontSize: '0.875rem' } }}
          />
          
          {/* Save/Cancel Icons below the text field */}
          <Box sx={{ 
            display: "flex", 
            justifyContent: "flex-end", 
            gap: 1, 
            mt: 1,
            position: "absolute",
            right: 0,
            bottom: -40
          }}>
            <Tooltip title="Cancel">
              <IconButton
                size="small"
                onClick={() => {
                  setIsAddingCity(false);
                  setNewCityName("");
                }}
                sx={{
                  bgcolor: "error.main",
                  color: "#fff",
                  "&:hover": {
                    bgcolor: "error.dark"
                  }
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Save City">
              <IconButton
                size="small"
                onClick={handleAddCity}
                disabled={!newCityName.trim()}
                sx={{
                  bgcolor: "success.main",
                  color: "#fff",
                  "&:hover": {
                    bgcolor: "success.dark"
                  },
                  "&.Mui-disabled": {
                    bgcolor: "action.disabledBackground",
                    color: "action.disabled"
                  }
                }}
              >
                <DoneIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
          
          <Typography variant="caption" color="text.secondary" sx={{ mt: 3, display: 'block', fontSize: '0.75rem' }}>
            <CheckCircleIcon color="warning" fontSize="small" /> Your city will be available after admin approval
          </Typography>
        </Box>
      </Slide>
    </Grid>
  </Grid>
</Paper>
{showDistrictHelper && formik.values.businessLocation?.stateId && !isAddingDistrict && (
              <Box sx={{ mb: 1, mt: -1 }}>
                <Paper 
           
            elevation={0} 
            sx={{ 
              borderRadius: 1,
              boxShadow: 1,
              p: 1, 
              mb: 2, 
              bgcolor: alpha("#4caf50", 0.05), 
              borderLeft: `4px solid #4caf50` 
            }}
          >
            <Box
  display="flex"
  alignItems="center"
  justifyContent="space-between"
  gap={1}
>
  <Box display="flex" alignItems="center" gap={0.5}>
    <InfoIcon sx={{ color: "#4caf50", fontSize: 14 }} />

    <Typography
      variant="caption"
      color="text.secondary"
      sx={{ fontSize: "0.75rem", lineHeight: 1.2 }}
    >
      Search for your district. If not found,
    </Typography>
  </Box>

  <Button
    size="small"
    variant="outlined"
   startIcon={<AddLocationIcon />}
    onClick={handleAddDistrictClick}
    sx={{
      fontSize: "0.75rem",
      px: 1,
      py: 0.25,
      minWidth: "auto",
      textTransform: "none",
      color: "primary.main",
      fontWeight: "bold",
      borderRadius: 1,
      whiteSpace: "nowrap",
      "&:hover": { backgroundColor: "transparent" },
    }}
  >
    Add your District
  </Button>
</Box>

          </Paper>
        </Box>
    )}

    {showCityHelper && formik.values.businessLocation?.districtId && !isAddingCity && (
              <Box sx={{ mb: 1, mt: -1 }}>
                <Paper 
            elevation={0} 
            sx={{ 
              p: 1, 
              mb: 2, 
              bgcolor: alpha("#9c27b0", 0.05), 
              borderLeft: `4px solid #9c27b0` 
            }}
          >
           
              
             <Box
  display="flex"
  alignItems="center"
  justifyContent="space-between"
  gap={1}
>
  <Box display="flex" alignItems="center" gap={0.5}>
    <InfoIcon sx={{ color: "#9c27b0", fontSize: 14 }} />

    <Typography
      variant="caption"
      color="text.secondary"
      sx={{ fontSize: "0.75rem", lineHeight: 1.2 }}
    >
      Search for your city. If not found,
    </Typography>
  </Box>

  <Button
    size="small"
    variant="outlined"
    onClick={handleAddCityClick}
    startIcon={<AddLocationIcon />}
    sx={{
      fontSize: "0.75rem",
      px: 1,
      py: 0.25,
      minWidth: "auto",
      textTransform: "none",
      borderColor: "#9c27b0",
      color: "#9c27b0",
      fontWeight: "bold",
      borderRadius: 1,
      whiteSpace: "nowrap",
      "&:hover": { backgroundColor: "transparent" },
    }}
  >
    Add your City
  </Button>
</Box>

          </Paper>
        </Box>
            )}
            
      {/* Business Address */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          mb: 3, 
          border: "1px solid", 
          borderColor: "divider", 
          borderRadius: 2,
          "& .MuiOutlinedInput-root": {
            borderRadius: 1,
            "& fieldset": {
              borderWidth: "0.5px",
            },
            "&:hover fieldset": {
              borderWidth: "0.5px",
            },
            "&.Mui-focused fieldset": {
              borderWidth: "0.5px",
              
            },
          },
          "& .MuiFormLabel-root": {
            fontSize: '0.875rem',
          },
          "& .MuiInputBase-input": {
            fontSize: '0.875rem',
          },
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="subtitle1" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: '0.875rem' }}>
            <BusinessIcon color="primary" fontSize="small" />
            Business Address
          </Typography>
          
          <TooltipWrapper title="Auto-detect location" disabled={isMapLoading}>
            <Button
              size="small"
              startIcon={<MyLocationIcon />}
              onClick={detectLocation}
              variant="outlined"
              disabled={isMapLoading}
              sx={{ fontSize: '0.75rem' }}
            >
              {isMapLoading ? "Detecting..." : "Auto-detect"}
            </Button>
          </TooltipWrapper>
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Business Address *"
              name="businessLocation.businessAddress"
              value={formik.values.businessLocation?.businessAddress || ""}
              onChange={(e) => {
                formik.setFieldValue("businessLocation.businessAddress", e.target.value);
              }}
              onBlur={formik.handleBlur}
              error={formik.touched.businessLocation?.businessAddress && Boolean(formik.errors.businessLocation?.businessAddress)}
              helperText={
                <Box>
                  <Typography variant="caption" sx={{ fontSize: '0.75rem' }}>
                    {formik.touched.businessLocation?.businessAddress && formik.errors.businessLocation?.businessAddress}
                  </Typography>
                  {addressFromMap && !formik.errors.businessLocation?.businessAddress && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                      <LocationIcon fontSize="small" color="success" />
                      <Typography variant="caption" color="success.main" sx={{ fontSize: '0.75rem' }}>
                        Auto-filled from map
                      </Typography>
                    </Box>
                  )}
                </Box>
              }
              multiline
              rows={2}
              size="small"
              InputProps={{
                endAdornment: getFieldStatus("businessAddress").icon,
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Locality/Area *"
              name="businessLocation.locality"
              value={formik.values.businessLocation?.locality || ""}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.businessLocation?.locality && Boolean(formik.errors.businessLocation?.locality)}
              helperText={formik.touched.businessLocation?.locality && formik.errors.businessLocation?.locality}
              size="small"
              InputProps={{
                endAdornment: getFieldStatus("locality").icon,
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Pincode *"
              name="businessLocation.pincode"
              value={formik.values.businessLocation?.pincode || ""}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                formik.setFieldValue("businessLocation.pincode", val);
              }}
              onBlur={formik.handleBlur}
              error={formik.touched.businessLocation?.pincode && Boolean(formik.errors.businessLocation?.pincode)}
              helperText={formik.touched.businessLocation?.pincode && formik.errors.businessLocation?.pincode}
              inputProps={{ maxLength: 6 }}
              size="small"
              InputProps={{
                endAdornment: getFieldStatus("pincode").icon,
              }}
            />
          </Grid>
        </Grid>

        {/* Map Section - Using Accordion like your previous component */}
        <Box sx={{ mt: 4 }}>
          <Accordion expanded={expanded} onChange={(_, isExpanded) => setExpanded(isExpanded)}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <MapIcon fontSize="small" />
                <Typography variant="subtitle2" sx={{ fontSize: '0.875rem' }}>
                  📍 Set Location on Map
                </Typography>
                {selectedCoords && (
                  <Chip
                    size="small"
                    label={`${selectedCoords.lat.toFixed(4)}, ${selectedCoords.lng.toFixed(4)}`}
                    variant="outlined"
                    sx={{ ml: 1, fontSize: '0.65rem' }}
                  />
                )}
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <DraggableMap onLocationChange={handleLocationChange} visible={expanded} />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', fontSize: '0.75rem' }}>
                💡 Drag the marker to set your exact location. The address will be auto-filled.
              </Typography>
            </AccordionDetails>
          </Accordion>
        </Box>
      </Paper>

      {/* Field Requirements */}
      <Collapse in={showRequirements}>
        <Paper 
          elevation={0} 
          sx={{ 
            mt: 2, 
            p: 2, 
            bgcolor: areAllFieldsComplete() ? alpha('#4caf50', 0.05) : alpha('#ff9800', 0.05),
            border: '1px solid',
            borderColor: areAllFieldsComplete() ? alpha('#4caf50', 0.2) : alpha('#ff9800', 0.2),
          }}
        >
          <Box display="flex" alignItems="center" gap={1} mb={1}>
            {areAllFieldsComplete() ? (
              <VerifiedIcon color="success" fontSize="small" />
            ) : (
              <WarningIcon color="warning" fontSize="small" />
            )}
            <Typography variant="body2" fontWeight="medium" sx={{ fontSize: '0.875rem' }}>
              {areAllFieldsComplete() ? "All Fields Complete ✓" : "Required Fields"}
            </Typography>
          </Box>
          
          <Box>
            {[
              { field: 'countryId', label: 'Country', value: formik.values.businessLocation?.countryId },
              { field: 'stateId', label: 'State', value: formik.values.businessLocation?.stateId },
              { field: 'districtId', label: 'District', value: formik.values.businessLocation?.districtId },
              { field: 'cityId', label: 'City', value: formik.values.businessLocation?.cityId },
              { field: 'businessAddress', label: 'Business Address', value: formik.values.businessLocation?.businessAddress },
              { field: 'locality', label: 'Locality', value: formik.values.businessLocation?.locality },
              { field: 'pincode', label: 'Pincode', value: formik.values.businessLocation?.pincode?.length === 6 },
            ].map((item, index) => (
              <Box key={index} display="flex" alignItems="center" gap={1} mb={0.5}>
                {item.value ? (
                  <CheckCircleIcon color="success" fontSize="small" />
                ) : (
                  <ErrorIcon color="error" fontSize="small" />
                )}
                <Typography variant="caption" sx={{ fontSize: '0.75rem' }}>
                  {item.label}: {item.value ? '✓ Complete' : '✗ Required'}
                </Typography>
              </Box>
            ))}
          </Box>

          {areAllFieldsComplete() && (
            <Box mt={1}>
              <Chip
                icon={<VerifiedIcon fontSize="small" />}
                label="Ready to proceed to next step"
                color="success"
                
                size="small"
                variant="outlined"
                sx={{ width: '100%', justifyContent: 'center', fontSize: '0.75rem' }}
              />
            </Box>
          )}
        </Paper>
      </Collapse>

      {/* Show Requirements Button */}
      {!showRequirements && (
        <Button
          fullWidth
          variant="text"
          size="small"
          onClick={() => setShowRequirements(true)}
          sx={{ mt: 2, fontSize: '0.75rem' }}
          startIcon={<InfoIcon fontSize="small" />}
        >
          Show Field Requirements
        </Button>
      )}

      {/* Success Message */}
      {requestSuccess && (
        <Fade in={requestSuccess}>
          <Alert 
            severity="success" 
            sx={{ mt: 2 }} 
            icon={<VerifiedIcon fontSize="small" />}
          >
            <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
              Location request submitted! It will be added after admin approval.
            </Typography>
          </Alert>
        </Fade>
      )}

      {/* Error Message */}
      {error && (
        <Fade in={!!error}>
          <Alert severity="error" sx={{ mt: 2 }}>
            <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
              {error}
            </Typography>
          </Alert>
        </Fade>
      )}
    </Box>
  );
};

export default BecomeSellerFormStep3;
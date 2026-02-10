import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Typography,
  Snackbar,
  Alert,
  Tooltip,
  InputAdornment,
  Grid,
  Card,
  CardContent,
  Chip,
  Paper,
  Avatar,
  Collapse,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  FormHelperText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Button,
} from "@mui/material";
import {
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Business as BusinessIcon,
  Home as HomeIcon,
  Storefront as StorefrontIcon,
  Apartment as ApartmentIcon,
  CorporateFare as CorporateFareIcon,
  Info as InfoIcon,
  Verified as VerifiedIcon,
  Warning as WarningIcon,
  Description as DescriptionIcon,
  ExpandMore as ExpandMoreIcon,
  ChevronRight as ChevronRightIcon,
  ArrowForward as ArrowForwardIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";

interface BecomeSellerFormStep2Props {
  formik: any;
  setDocumentVerifiedGlobal: (value: boolean) => void;
}

const BecomeSellerFormStep2: React.FC<BecomeSellerFormStep2Props> = ({
  formik,
  setDocumentVerifiedGlobal,
}) => {
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarError, setSnackbarError] = useState(false);
  const [showRequirements, setShowRequirements] = useState(false);
  const [showDocumentAccordion, setShowDocumentAccordion] = useState(false);
  const [selectedBusinessForDetails, setSelectedBusinessForDetails] = useState<string | null>(null);

  const businessTypes = [
    {
      value: "HOUSEHOLD",
      label: "Household",
      description: "Home-based individual business",
      icon: <HomeIcon />,
      color: "#4caf50",
      requirements: ["Owner PAN", "Owner Aadhaar"],
      documentTypes: ["Personal ID", "Address Proof", "Bank Statement"],
      recommendedDocs: [
        "Personal ID (Aadhaar/Passport/Driving License)",
        "Address Proof (Utility Bill/Rental Agreement)",
        "Bank Statement (Last 3 months)",
        "Owner PAN Card"
      ],
      defaultDocumentType: "PERSONAL_ID",
      // Define which document types are relevant for this business type
      allowedDocumentTypes: ["PERSONAL_ID", "ADDRESS_PROOF", "PAN_CARD", "BANK_STATEMENT"]
    },
    {
      value: "SMALL",
      label: " Business",
      description: "Local shop or small enterprise",
      icon: <StorefrontIcon />,
      color: "#2196f3",
      requirements: ["Owner PAN", "Owner Aadhaar"],
      documentTypes: ["Trade License", "Shop Act License", "MSME Certificate"],
      recommendedDocs: [
        "Trade License",
        "Shop Act Registration Certificate",
        "MSME/Udyam Registration",
        "Business Address Proof",
        "Owner PAN & Aadhaar"
      ],
      defaultDocumentType: "TRADE_LICENSE",
      allowedDocumentTypes: ["TRADE_LICENSE", "SHOP_ACT_LICENSE", "MSME_CERTIFICATE", "ADDRESS_PROOF", "PAN_CARD", "BANK_STATEMENT"]
    },
    {
      value: "MEDIUM",
      label: "Medium Scale",
      description: "Registered business with GST",
      icon: <ApartmentIcon />,
      color: "#ff9800",
      requirements: ["Business PAN", "GSTIN"],
      documentTypes: ["GST Certificate", "Incorporation Certificate", "MOA/AOA"],
      recommendedDocs: [
        "GST Registration Certificate",
        "Incorporation Certificate",
        "MOA & AOA",
        "Business PAN Card",
        "Bank Statement"
      ],
      defaultDocumentType: "GST_CERTIFICATE",
      allowedDocumentTypes: ["GST_CERTIFICATE", "INCORPORATION_CERTIFICATE", "MOA_AOA", "PAN_CARD", "BANK_STATEMENT", "PARTNERSHIP_DEED"]
    },
    {
      value: "LARGE",
      label: "Large/Corporate",
      description: "Corporate entity or large enterprise",
      icon: <CorporateFareIcon />,
      color: "#9c27b0",
      requirements: ["Business PAN", "GSTIN"],
      documentTypes: ["Certificate of Incorporation", "Board Resolution", "Audited Financials"],
      recommendedDocs: [
        "Certificate of Incorporation",
        "Board Resolution",
        "Audited Financials (Last 2 years)",
        "Company PAN Card",
        "GST Certificate",
        "Bank Statement"
      ],
      defaultDocumentType: "INCORPORATION_CERTIFICATE",
      allowedDocumentTypes: ["INCORPORATION_CERTIFICATE", "BOARD_RESOLUTION", "AUDITED_FINANCIALS", "GST_CERTIFICATE", "PAN_CARD", "BANK_STATEMENT", "MOA_AOA"]
    },
  ];

  // Complete document types list
  const allDocumentTypes = [
    { value: "", label: "Please select a document type", disabled: true },
    { value: "PERSONAL_ID", label: "Personal ID (Aadhaar/Passport/Driving License)" },
    { value: "ADDRESS_PROOF", label: "Address Proof (Utility Bill/Rental Agreement)" },
    { value: "PAN_CARD", label: "PAN Card" },
    { value: "GST_CERTIFICATE", label: "GST Certificate" },
    { value: "TRADE_LICENSE", label: "Trade License" },
    { value: "MSME_CERTIFICATE", label: "MSME/Udyam Registration Certificate" },
    { value: "INCORPORATION_CERTIFICATE", label: "Certificate of Incorporation" },
    { value: "MOA_AOA", label: "MOA & AOA" },
    { value: "BANK_STATEMENT", label: "Bank Statement/Cancelled Cheque" },
    { value: "SHOP_ACT_LICENSE", label: "Shop Act License" },
    { value: "PARTNERSHIP_DEED", label: "Partnership Deed" },
    { value: "AUDITED_FINANCIALS", label: "Audited Financial Statements" },
    { value: "BOARD_RESOLUTION", label: "Board Resolution" },
  ];

  // Get filtered document types based on selected business type
  const getFilteredDocumentTypes = () => {
    const currentBusinessType = getCurrentBusinessType();
    
    if (!currentBusinessType) {
      // If no business type selected, show all but with first option as placeholder
      return allDocumentTypes;
    }
    
    // Filter to show only allowed document types for this business
    const filtered = allDocumentTypes.filter(docType => 
      docType.value === "" || // Keep the placeholder
      currentBusinessType.allowedDocumentTypes.includes(docType.value)
    );
    
    return filtered;
  };

  // Validation functions
  const validatePAN = (pan: string) => {
    if (!pan) return false;
    return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan);
  };

  const validateGSTIN = (gstin: string) => {
    if (!gstin) return false;
    return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin);
  };

  const validateAadhaar = (aadhaar: string) => {
    if (!aadhaar) return false;
    return /^[2-9]{1}[0-9]{11}$/.test(aadhaar);
  };

  const validateBusinessName = (name: string) => {
    return name && name.trim().length >= 2;
  };

  // Check if all required fields are complete for current business type
  const areAllFieldsComplete = () => {
    const { businessType, businessName, businessPan, gstin, ownerPan, ownerAadhaar, businessDocumentType } = formik.values;
    
    if (!businessType || !validateBusinessName(businessName) || !businessDocumentType) {
      return false;
    }

    switch (businessType) {
      case "HOUSEHOLD":
      case "SMALL":
        return validatePAN(ownerPan) && validateAadhaar(ownerAadhaar);
      case "MEDIUM":
      case "LARGE":
        return validatePAN(businessPan) && validateGSTIN(gstin);
      default:
        return false;
    }
  };

  // Update parent component about verification status
  useEffect(() => {
    const isComplete = areAllFieldsComplete();
    setDocumentVerifiedGlobal(isComplete);
  }, [formik.values, setDocumentVerifiedGlobal]);

  const handleBusinessTypeChange = (type: string) => {
    const businessType = businessTypes.find(t => t.value === type);
    
    if (businessType) {
      formik.setFieldValue("businessType", type);
      formik.setFieldValue("businessName", "");
      // Auto-populate default document type based on business type
      formik.setFieldValue("businessDocumentType", businessType.defaultDocumentType);
      
      // Reset document fields when business type changes
      if (type === "HOUSEHOLD" || type === "SMALL") {
        formik.setFieldValue("businessPan", "");
        formik.setFieldValue("gstin", "");
        formik.setFieldValue("ownerPan", "");
        formik.setFieldValue("ownerAadhaar", "");
      } else {
        formik.setFieldValue("businessPan", "");
        formik.setFieldValue("gstin", "");
        formik.setFieldValue("ownerPan", "");
        formik.setFieldValue("ownerAadhaar", "");
      }
      
      // Close the accordion when business type is selected
      setShowDocumentAccordion(false);
      setSelectedBusinessForDetails(null);
      setShowRequirements(true);
    }
  };

  const handleClearBusinessType = () => {
    formik.setFieldValue("businessType", "");
    formik.setFieldValue("businessName", "");
    formik.setFieldValue("businessDocumentType", "");
    formik.setFieldValue("businessPan", "");
    formik.setFieldValue("gstin", "");
    formik.setFieldValue("ownerPan", "");
    formik.setFieldValue("ownerAadhaar", "");
    
    setShowDocumentAccordion(false);
    setSelectedBusinessForDetails(null);
    setShowRequirements(false);
  };

  const handleDocumentChipClick = (businessTypeValue: string) => {
    const businessType = businessTypes.find(type => type.value === businessTypeValue);
    if (businessType) {
      if (selectedBusinessForDetails === businessTypeValue && showDocumentAccordion) {
        // If clicking the same chip, toggle accordion
        setShowDocumentAccordion(false);
        setSelectedBusinessForDetails(null);
      } else {
        // Show accordion with new business details
        setSelectedBusinessForDetails(businessTypeValue);
        setShowDocumentAccordion(true);
      }
    }
  };

  const getSelectedBusinessDetails = () => {
    return businessTypes.find(type => type.value === selectedBusinessForDetails);
  };

  const showSnackbar = (message: string, isError: boolean = false) => {
    setSnackbarMessage(message);
    setSnackbarError(isError);
    setSnackbarOpen(true);
  };

  const getCurrentBusinessType = () => {
    return businessTypes.find(type => type.value === formik.values.businessType);
  };

  const isLargeOrMedium = ["MEDIUM", "LARGE"].includes(formik.values.businessType);
  const isHouseholdOrSmall = ["HOUSEHOLD", "SMALL"].includes(formik.values.businessType);

  const renderBusinessTypeCards = () => (
    <Box>
      <Typography variant="caption" color="text.secondary" gutterBottom>
        Select your business type (required)
      </Typography>
      <Grid container spacing={2} sx={{ mt: 1, borderRadius: 0 }}>
        {businessTypes.map((type) => (
          <Grid item xs={12} sm={6} key={type.value}>
            <Card
              sx={{
                cursor: "pointer",
                border: formik.values.businessType === type.value 
                  ? `2px solid ${type.color}`
                  : "1px solid #e0e0e0",
                backgroundColor: formik.values.businessType === type.value 
                  ? alpha(type.color, 0.08)
                  : "white",
                transition: "all 0.2s ease",
                "&:hover": {
                  transform: "translateY(-2px)",
                  boxShadow: 2,
                  borderColor: alpha(type.color, 0.5),
                },
              }}
              onClick={() => handleBusinessTypeChange(type.value)}
            >
              <CardContent sx={{ p: 2 }}>
                <Box display="flex" alignItems="flex-start" gap={2}>
                  <Avatar sx={{ 
                    bgcolor: alpha(type.color, 0.1), 
                    color: type.color, 
                    width: 48, 
                    height: 48,
                    mt: 0.5,
                    borderRadius: 0,
                  }}>
                    {type.icon}
                  </Avatar>
                  
                  <Box flex={1}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Typography variant="subtitle1" fontWeight="bold">
                        {type.label}
                      </Typography>
                      {formik.values.businessType === type.value && (
                        <CheckCircleIcon sx={{ color: type.color, fontSize: 20 }} />
                      )}
                    </Box>
                    
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                      {type.description}
                    </Typography>
                    
                    <Box display="flex" flexWrap="wrap" gap={0.5} mt={1}>
                      {type.requirements.map((req, idx) => (
                        <Chip
                          key={idx}
                          label={req}
                          size="small"
                          sx={{ 
                            bgcolor: alpha(type.color, 0.1), 
                            color: type.color,
                            fontSize: '0.7rem',
                            height: 20,
                            borderRadius: 0,
                          }}
                        />
                      ))}
                    </Box>
                    
                    {/* Document Types Chip - Clickable */}
                    <Box sx={{ mt: 1.5 }}>
                      <Chip
                        label="Document Types"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent card selection
                          handleDocumentChipClick(type.value);
                        }}
                        variant="outlined"
                        sx={{
                          borderRadius: 0,
                          bgcolor: selectedBusinessForDetails === type.value && showDocumentAccordion
                            ? alpha(type.color, 0.1) 
                            : 'transparent',
                          borderColor: type.color,
                          color: type.color,
                          fontSize: '0.75rem',
                          '&:hover': {
                            bgcolor: alpha(type.color, 0.15),
                          },
                        }}
                      />
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  const renderDocumentAccordion = () => {
    const selectedBusiness = getSelectedBusinessDetails();
    
    if (!selectedBusiness || !showDocumentAccordion) {
      return null;
    }

    return (
      <Accordion
        expanded={showDocumentAccordion}
        sx={{
          mt: 3,
          borderRadius: '8px !important',
          overflow: 'hidden',
          '&:before': { display: 'none' },
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          border: `1px solid ${alpha(selectedBusiness.color, 0.3)}`,
        }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          sx={{
            bgcolor: alpha(selectedBusiness.color, 0.05),
            borderBottom: `1px solid ${alpha(selectedBusiness.color, 0.2)}`,
            '&.Mui-expanded': {
              minHeight: 48,
            },
            '& .MuiAccordionSummary-content': {
              alignItems: 'center',
              gap: 2,
            }
          }}
        >
          <Avatar sx={{ 
            bgcolor: alpha(selectedBusiness.color, 0.1), 
            color: selectedBusiness.color,
            width: 36,
            height: 36,
          }}>
            {selectedBusiness.icon}
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight="bold">
              {selectedBusiness.label} - Required Documents
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Recommended document type: {allDocumentTypes.find(doc => doc.value === selectedBusiness.defaultDocumentType)?.label}
            </Typography>
          </Box>
        </AccordionSummary>
        
        <AccordionDetails sx={{ pt: 3, pb: 3 }}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 3,
              bgcolor: alpha(selectedBusiness.color, 0.03),
              border: `1px solid ${alpha(selectedBusiness.color, 0.2)}`,
              borderRadius: 2,
            }}
          >
            <Typography variant="subtitle2" fontWeight="bold" gutterBottom sx={{ color: selectedBusiness.color, mb: 2 }}>
              📋 Required Documents for {selectedBusiness.label}
            </Typography>
            
            <List dense sx={{ mb: 3 }}>
              {selectedBusiness.recommendedDocs.map((doc, index) => (
                <ListItem 
                  key={index} 
                  sx={{ 
                    py: 1.5, 
                    borderBottom: index < selectedBusiness.recommendedDocs.length - 1 ? '1px solid' : 'none',
                    borderColor: 'divider',
                    '&:hover': {
                      bgcolor: alpha(selectedBusiness.color, 0.05),
                    }
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <ChevronRightIcon sx={{ color: selectedBusiness.color }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary={doc}
                    primaryTypographyProps={{ 
                      variant: 'body2',
                    }}
                  />
                </ListItem>
              ))}
            </List>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 3 }}>
              <Button
                fullWidth
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                sx={{ 
                  bgcolor: selectedBusiness.color,
                  '&:hover': {
                    bgcolor: alpha(selectedBusiness.color, 0.8),
                  },
                  py: 1.2,
                }}
                onClick={() => {
                  handleBusinessTypeChange(selectedBusiness.value);
                  // Accordion will close automatically via handleBusinessTypeChange
                }}
              >
                Select {selectedBusiness.label} Business
              </Button>
              
              <Typography variant="caption" color="text.secondary" align="center">
                Note: {selectedBusiness.defaultDocumentType ? 
                  `"${allDocumentTypes.find(doc => doc.value === selectedBusiness.defaultDocumentType)?.label}" will be auto-selected as the document type.` 
                  : "Please select a document type after choosing this business."}
              </Typography>
            </Box>
          </Paper>
        </AccordionDetails>
      </Accordion>
    );
  };

  const renderDocumentTypeSelector = () => {
    const filteredDocumentTypes = getFilteredDocumentTypes();
    const currentBusinessType = getCurrentBusinessType();
    
    return (
      <Box sx={{ mt: 3 }}>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Primary Business Document Type (required)
        </Typography>
        <FormControl 
          fullWidth 
          size="small"
          error={formik.touched.businessDocumentType && Boolean(formik.errors.businessDocumentType)}
        >
          <InputLabel id="business-document-type-label">Document Type</InputLabel>
          <Select
            labelId="business-document-type-label"
            name="businessDocumentType"
            value={formik.values.businessDocumentType || ""}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            label="Document Type"
            startAdornment={
              <InputAdornment position="start">
                <DescriptionIcon color="action" fontSize="small" />
              </InputAdornment>
            }
            sx={{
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
                  boxShadow: "0 0 0 1px rgba(25, 118, 210, 0.08)",
                },
              },
            }}
          >
            {filteredDocumentTypes.map((docType) => (
              <MenuItem 
                key={docType.value} 
                value={docType.value}
                disabled={docType.disabled}
                sx={{ 
                  fontStyle: docType.disabled ? 'italic' : 'normal',
                  color: docType.disabled ? 'text.disabled' : 'inherit'
                }}
              >
                {docType.label}
              </MenuItem>
            ))}
          </Select>
          {formik.touched.businessDocumentType && formik.errors.businessDocumentType ? (
            <FormHelperText error>{formik.errors.businessDocumentType}</FormHelperText>
          ) : (
            <FormHelperText>
              {currentBusinessType ? 
                `Select document type for ${currentBusinessType?.label}` : 
                "Select the primary document type for verification"}
              {formik.values.businessDocumentType && (
                <CheckCircleIcon color="success" fontSize="small" sx={{ ml: 1, verticalAlign: 'middle' }} />
              )}
            </FormHelperText>
          )}
        </FormControl>

        {/* Document type recommendations based on business type */}
        {currentBusinessType && (
          <Paper 
            elevation={0}
            sx={{
              mt: 1,
              p: 1.5,
              bgcolor: alpha(currentBusinessType.color, 0.05),
              borderLeft: `3px solid ${currentBusinessType.color}`,
            }}
          >
            <Typography variant="caption" fontWeight="medium">
              Recommended for {currentBusinessType?.label}: {currentBusinessType?.documentTypes.join(", ")}
            </Typography>
          </Paper>
        )}
      </Box>
    );
  };

  const renderBasicDetails = () => (
    <Box>
      <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 2 }}>
        Basic Business Information
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            name="businessName"
            label="Business Name *"
            value={formik.values.businessName}
            onChange={(e) => {
              formik.setFieldValue("businessName", e.target.value);
            }}
            onBlur={formik.handleBlur}
            error={formik.touched.businessName && Boolean(formik.errors.businessName)}
            helperText={formik.touched.businessName && formik.errors.businessName || "Enter your business name"}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <BusinessIcon color="action" fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: formik.values.businessName && (
                <InputAdornment position="end">
                  {validateBusinessName(formik.values.businessName) ? (
                    <CheckCircleIcon color="success" fontSize="small" />
                  ) : (
                    <ErrorIcon color="error" fontSize="small" />
                  )}
                </InputAdornment>
              ),
            }}
            size="small"
            sx={{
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
                  boxShadow: "0 0 0 1px rgba(25, 118, 210, 0.08)",
                },
              },
            }}
          />
        </Grid>
      </Grid>
    </Box>
  );

  const renderDocumentFields = () => {
    const currentType = getCurrentBusinessType();
    
    return (
      <Box>
        {currentType && (
          <Paper 
            elevation={0} 
            sx={{ 
              p: 1.5, 
              mb: 2, 
              bgcolor: alpha(currentType.color, 0.05), 
              borderLeft: `3px solid ${currentType.color}` 
            }}
          >
            <Box display="flex" alignItems="center" gap={1}>
              <InfoIcon sx={{ color: currentType.color, fontSize: 18 }} />
              <Typography variant="caption" fontWeight="medium">
                Required for {currentType.label}: {currentType.requirements.join(", ")}
              </Typography>
            </Box>
          </Paper>
        )}

        {isLargeOrMedium && (
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Tooltip title="Format: ABCDE1234F" arrow>
                <TextField
                  fullWidth
                  name="businessPan"
                  label="Business PAN Number *"
                  value={formik.values.businessPan}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^A-Z0-9]/gi, "").toUpperCase();
                    formik.setFieldValue("businessPan", val);
                  }}
                  onBlur={(e) => {
                    formik.handleBlur(e);
                    if (formik.values.businessPan && !validatePAN(formik.values.businessPan)) {
                      formik.setFieldError("businessPan", "Invalid PAN format");
                    }
                  }}
                  error={formik.touched.businessPan && Boolean(formik.errors.businessPan)}
                  helperText={formik.touched.businessPan && formik.errors.businessPan || "10-character business PAN"}
                  inputProps={{ maxLength: 10 }}
                  size="small"
                  InputProps={{
                    endAdornment: formik.values.businessPan && (
                      <InputAdornment position="end">
                        {validatePAN(formik.values.businessPan) ? (
                          <CheckCircleIcon color="success" fontSize="small" />
                        ) : (
                          <ErrorIcon color="error" fontSize="small" />
                        )}
                      </InputAdornment>
                    ),
                  }}
                  sx={{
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
                        boxShadow: "0 0 0 1px rgba(25, 118, 210, 0.08)",
                      },
                    },
                  }}
                />
              </Tooltip>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Tooltip title="Format: 22ABCDE1234F1Z5" arrow>
                <TextField
                  fullWidth
                  name="gstin"
                  label="GSTIN Number *"
                  value={formik.values.gstin}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^A-Z0-9]/gi, "").toUpperCase();
                    formik.setFieldValue("gstin", val);
                  }}
                  onBlur={(e) => {
                    formik.handleBlur(e);
                    if (formik.values.gstin && !validateGSTIN(formik.values.gstin)) {
                      formik.setFieldError("gstin", "Invalid GSTIN format");
                    }
                  }}
                  error={formik.touched.gstin && Boolean(formik.errors.gstin)}
                  helperText={formik.touched.gstin && formik.errors.gstin || "15-character GSTIN"}
                  inputProps={{ maxLength: 15 }}
                  size="small"
                  InputProps={{
                    endAdornment: formik.values.gstin && (
                      <InputAdornment position="end">
                        {validateGSTIN(formik.values.gstin) ? (
                          <CheckCircleIcon color="success" fontSize="small" />
                        ) : (
                          <ErrorIcon color="error" fontSize="small" />
                        )}
                      </InputAdornment>
                    ),
                  }}
                  sx={{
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
                        boxShadow: "0 0 0 1px rgba(25, 118, 210, 0.08)",
                      },
                    },
                  }}
                />
              </Tooltip>
            </Grid>
          </Grid>
        )}

        {isHouseholdOrSmall && (
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Tooltip title="Format: ABCDE1234F" arrow>
                <TextField
                  fullWidth
                  name="ownerPan"
                  label="Owner PAN Number *"
                  value={formik.values.ownerPan}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^A-Z0-9]/gi, "").toUpperCase();
                    formik.setFieldValue("ownerPan", val);
                  }}
                  onBlur={(e) => {
                    formik.handleBlur(e);
                    if (formik.values.ownerPan && !validatePAN(formik.values.ownerPan)) {
                      formik.setFieldError("ownerPan", "Invalid PAN format");
                    }
                  }}
                  error={formik.touched.ownerPan && Boolean(formik.errors.ownerPan)}
                  helperText={formik.touched.ownerPan && formik.errors.ownerPan || "10-character PAN"}
                  inputProps={{ maxLength: 10 }}
                  size="small"
                  InputProps={{
                    endAdornment: formik.values.ownerPan && (
                      <InputAdornment position="end">
                        {validatePAN(formik.values.ownerPan) ? (
                          <CheckCircleIcon color="success" fontSize="small" />
                        ) : (
                          <ErrorIcon color="error" fontSize="small" />
                        )}
                      </InputAdornment>
                    ),
                  }}
                  sx={{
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
                        boxShadow: "0 0 0 1px rgba(25, 118, 210, 0.08)",
                      },
                    },
                  }}
                />
              </Tooltip>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Tooltip title="12-digit Aadhaar number" arrow>
                <TextField
                  fullWidth
                  name="ownerAadhaar"
                  label="Owner Aadhaar Number *"
                  value={formik.values.ownerAadhaar}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "").slice(0, 12);
                    formik.setFieldValue("ownerAadhaar", val);
                  }}
                  onBlur={(e) => {
                    formik.handleBlur(e);
                    if (formik.values.ownerAadhaar && !validateAadhaar(formik.values.ownerAadhaar)) {
                      formik.setFieldError("ownerAadhaar", "Invalid Aadhaar number");
                    }
                  }}
                  error={formik.touched.ownerAadhaar && Boolean(formik.errors.ownerAadhaar)}
                  helperText={formik.touched.ownerAadhaar && formik.errors.ownerAadhaar || "12-digit Aadhaar"}
                  inputProps={{ maxLength: 12 }}
                  size="small"
                  InputProps={{
                    endAdornment: formik.values.ownerAadhaar && (
                      <InputAdornment position="end">
                        {validateAadhaar(formik.values.ownerAadhaar) ? (
                          <CheckCircleIcon color="success" fontSize="small" />
                        ) : (
                          <ErrorIcon color="error" fontSize="small" />
                        )}
                      </InputAdornment>
                    ),
                  }}
                  sx={{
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
                        boxShadow: "0 0 0 1px rgba(25, 118, 210, 0.08)",
                      },
                    },
                  }}
                />
              </Tooltip>
            </Grid>
          </Grid>
        )}

        {/* Document Type Selector */}
        {renderDocumentTypeSelector()}

        {/* Overall Verification Status */}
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
              <Typography variant="body2" fontWeight="medium">
                {areAllFieldsComplete() ? "All Fields Complete ✓" : "Fields Required"}
              </Typography>
            </Box>
            
            <Box>
              {/* Business Type Check */}
              <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                {formik.values.businessType ? (
                  <CheckCircleIcon color="success" fontSize="small" />
                ) : (
                  <ErrorIcon color="error" fontSize="small" />
                )}
                <Typography variant="caption">
                  Business Type: {formik.values.businessType ? '✓ Selected' : '✗ Required'}
                </Typography>
              </Box>

              {/* Business Name Check */}
              <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                {validateBusinessName(formik.values.businessName) ? (
                  <CheckCircleIcon color="success" fontSize="small" />
                ) : (
                  <ErrorIcon color="error" fontSize="small" />
                )}
                <Typography variant="caption">
                  Business Name: {validateBusinessName(formik.values.businessName) ? '✓ Valid' : '✗ Required (min 2 chars)'}
                </Typography>
              </Box>

              {/* Business Document Type Check */}
              <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                {formik.values.businessDocumentType ? (
                  <CheckCircleIcon color="success" fontSize="small" />
                ) : (
                  <ErrorIcon color="error" fontSize="small" />
                )}
                <Typography variant="caption">
                  Document Type: {formik.values.businessDocumentType ? '✓ Selected' : '✗ Required'}
                </Typography>
              </Box>

              {/* Document Checks */}
              {isLargeOrMedium && (
                <>
                  <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                    {validatePAN(formik.values.businessPan) ? (
                      <CheckCircleIcon color="success" fontSize="small" />
                    ) : (
                      <ErrorIcon color="error" fontSize="small" />
                    )}
                    <Typography variant="caption">
                      Business PAN: {validatePAN(formik.values.businessPan) ? '✓ Valid' : '✗ Required'}
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center" gap={1}>
                    {validateGSTIN(formik.values.gstin) ? (
                      <CheckCircleIcon color="success" fontSize="small" />
                    ) : (
                      <ErrorIcon color="error" fontSize="small" />
                    )}
                    <Typography variant="caption">
                      GSTIN: {validateGSTIN(formik.values.gstin) ? '✓ Valid' : '✗ Required'}
                    </Typography>
                  </Box>
                </>
              )}
              
              {isHouseholdOrSmall && (
                <>
                  <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                    {validatePAN(formik.values.ownerPan) ? (
                      <CheckCircleIcon color="success" fontSize="small" />
                    ) : (
                      <ErrorIcon color="error" fontSize="small" />
                    )}
                    <Typography variant="caption">
                      Owner PAN: {validatePAN(formik.values.ownerPan) ? '✓ Valid' : '✗ Required'}
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center" gap={1}>
                    {validateAadhaar(formik.values.ownerAadhaar) ? (
                      <CheckCircleIcon color="success" fontSize="small" />
                    ) : (
                      <ErrorIcon color="error" fontSize="small" />
                    )}
                    <Typography variant="caption">
                      Owner Aadhaar: {validateAadhaar(formik.values.ownerAadhaar) ? '✓ Valid' : '✗ Required'}
                    </Typography>
                  </Box>
                </>
              )}
            </Box>

            {areAllFieldsComplete() && (
              <Box mt={1}>
                <Chip
                  icon={<VerifiedIcon />}
                  label="Ready to proceed to next step"
                  color="success"
                  size="small"
                  variant="outlined"
                  sx={{ width: '100%', justifyContent: 'center', borderRadius: 0 }}
                />
              </Box>
            )}
          </Paper>
        </Collapse>
      </Box>
    );
  };

  return (
    <Box className="space-y-6">
      {!formik.values.businessType ? (
        <>
          {renderBusinessTypeCards()}
          {renderDocumentAccordion()}
        </>
      ) : (
        <Box>
          {/* Selected Business Type Badge */}
          <Box sx={{ mb: 3 }}>
            {getCurrentBusinessType() && (
              <Chip
                icon={getCurrentBusinessType()?.icon}
                label={`${getCurrentBusinessType()?.label} Business`}
                onDelete={handleClearBusinessType}
                deleteIcon={<CloseIcon />}
                color="primary"
                variant="outlined"
                
                sx={{ 
                  
                  bgcolor: alpha(getCurrentBusinessType()!.color, 0.1),
                  borderColor: getCurrentBusinessType()!.color,
                  color: getCurrentBusinessType()!.color,
                  borderRadius: 0,
                  '& .MuiChip-deleteIcon': {
                    color: getCurrentBusinessType()!.color,
                    '&:hover': {
                      color: alpha(getCurrentBusinessType()!.color, 0.7),
                    }
                  }
                }}
              />
            )}
          </Box>

          {/* Basic Details */}
          {renderBasicDetails()}

          {/* Document Fields */}
          <Box sx={{ mt: 4 }}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Business Documents
            </Typography>
            {renderDocumentFields()}
          </Box>
        </Box>
      )}

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarError ? "error" : "success"}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default BecomeSellerFormStep2;
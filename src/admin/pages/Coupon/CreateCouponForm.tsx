import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  TextField,
  Button,
  Box,
  Grid,
  Alert,
  Snackbar,
  CircularProgress,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { Dayjs } from "dayjs";
import { useAppDispatch, useAppSelector } from "../../../Redux Toolkit/Store";
import { createCoupon } from "../../../Redux Toolkit/Admin/AdminCouponSlice";

interface CouponFormValues {
  code: string;
  discountPercentage: number;
  validityStartDate: Dayjs | null;
  validityEndDate: Dayjs | null;
  minimumOrderValue: number;
}

// ✅ Removed React.FC to avoid TS2322 error
const CouponForm = () => {
  const dispatch = useAppDispatch();
  const { adminCoupon } = useAppSelector((store) => store);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const formik = useFormik<CouponFormValues>({
    initialValues: {
      code: "",
      discountPercentage: 0,
      validityStartDate: null,
      validityEndDate: null,
      minimumOrderValue: 0,
    },
    validationSchema: Yup.object({
      code: Yup.string()
        .required("Coupon code is required")
        .min(3, "Code should be at least 3 characters")
        .max(20, "Code should be at most 20 characters"),
      discountPercentage: Yup.number()
        .required("Discount percentage is required")
        .min(1, "Discount should be at least 1%")
        .max(100, "Discount cannot exceed 100%"),
      validityStartDate: Yup.date()
        .nullable()
        .required("Start date is required")
        .typeError("Invalid date"),
      validityEndDate: Yup.date()
        .nullable()
        .required("End date is required")
        .typeError("Invalid date")
        .min(Yup.ref("validityStartDate"), "End date cannot be before start date"),
      minimumOrderValue: Yup.number()
        .required("Minimum order value is required")
        .min(1, "Minimum order value should be at least 1"),
    }),
    onSubmit: (values) => {
      const formattedValues = {
        ...values,
        validityStartDate: values.validityStartDate?.toISOString() ?? null,
        validityEndDate: values.validityEndDate?.toISOString() ?? null,
      };
      dispatch(
        createCoupon({
          coupon: formattedValues,
          jwt: localStorage.getItem("jwt") || "",
        })
      );
    },
  });

  useEffect(() => {
    if (adminCoupon.couponCreated) setSnackbarOpen(true);
  }, [adminCoupon.couponCreated]);

  return (
    <Box className="max-w-3xl">
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Box component="form" onSubmit={formik.handleSubmit} sx={{ mt: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="code"
                name="code"
                label="Coupon Code"
                value={formik.values.code}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.code && Boolean(formik.errors.code)}
                helperText={formik.touched.code && formik.errors.code}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="discountPercentage"
                name="discountPercentage"
                label="Discount Percentage"
                type="number"
                value={formik.values.discountPercentage}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.discountPercentage &&
                  Boolean(formik.errors.discountPercentage)
                }
                helperText={
                  formik.touched.discountPercentage &&
                  formik.errors.discountPercentage
                }
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <DatePicker
  label="Validity Start Date"
  value={formik.values.validityStartDate}
  onChange={(value:any) =>
    formik.setFieldValue("validityStartDate", value as Dayjs | null)
  }
  renderInput={(params:any) => (
    <TextField
      {...params}
      fullWidth
      margin="normal"
      error={formik.touched.validityStartDate && Boolean(formik.errors.validityStartDate)}
      helperText={formik.touched.validityStartDate && formik.errors.validityStartDate}
    />
  )}
/>
            </Grid>

            <Grid item xs={12} sm={6}>
              <DatePicker
  label="Validity End Date"
  value={formik.values.validityEndDate}
  onChange={(value:any) =>
    formik.setFieldValue("validityEndDate", value as Dayjs | null)
  }
  renderInput={(params:any) => (
    <TextField
      {...params}
      fullWidth
      margin="normal"
      error={formik.touched.validityEndDate && Boolean(formik.errors.validityEndDate)}
      helperText={formik.touched.validityEndDate && formik.errors.validityEndDate}
    />
  )}
/>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                id="minimumOrderValue"
                name="minimumOrderValue"
                label="Minimum Order Value"
                type="number"
                value={formik.values.minimumOrderValue}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.minimumOrderValue &&
                  Boolean(formik.errors.minimumOrderValue)
                }
                helperText={
                  formik.touched.minimumOrderValue &&
                  formik.errors.minimumOrderValue
                }
              />
            </Grid>

            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={adminCoupon.loading}
              >
                {adminCoupon.loading ? <CircularProgress size={27} /> : "Create Coupon"}
              </Button>
            </Grid>
          </Grid>
        </Box>
      </LocalizationProvider>

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={adminCoupon.error ? "error" : "success"}
        >
          {adminCoupon.error ? adminCoupon.error : "Coupon created successfully"}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CouponForm;

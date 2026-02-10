import axios from "axios";

export const fetchAddressFromCoords = async (lat: number, lon: number) => {
  const res = await axios.get(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
  );
  return res.data;
};

export const fetchFromPincode = async (pincode: string) => {
  const res = await axios.get(`https://api.postalpincode.in/pincode/${pincode}`);
  return res.data[0]?.PostOffice?.[0];
};
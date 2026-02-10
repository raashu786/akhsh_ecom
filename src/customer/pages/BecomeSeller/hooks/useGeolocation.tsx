import { useState, useEffect } from "react";

const useGeolocation = () => {
  const [coords, setCoords] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        setError("Unable to retrieve your location");
      },
      { enableHighAccuracy: true }
    );
  }, []);

  return { coords, error };
};

export default useGeolocation;
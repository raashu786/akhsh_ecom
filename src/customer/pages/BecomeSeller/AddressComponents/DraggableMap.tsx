import React, { useEffect, useState, useRef } from "react";
import { LoadScript, GoogleMap, Marker, InfoWindow } from "@react-google-maps/api";
import { fetchAddressFromCoords } from "../../../util/geocodeUtils";
import CircularProgress from '@mui/material/CircularProgress';
const libraries: ("places")[] = ["places"];

const mapContainerStyle = {
  height: "300px",
  width: "100%",
  borderRadius: "12px"
};

interface Props {
  onLocationChange: (latlng: { lat: number; lng: number }, fullAddress: string) => void;
  visible?: boolean;
}

const DraggableMap: React.FC<Props> = ({ onLocationChange, visible = true }) => {
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [address, setAddress] = useState("");
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [shouldRender, setShouldRender] = useState(false);
  const [isInfoWindowOpen, setIsInfoWindowOpen] = useState(false);
  const markerRef = useRef<google.maps.Marker | null>(null);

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
    
    // Try to get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const latlng = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
          updateLocation(latlng);
        },
        () => {
          // Default to a central location if geolocation fails
          const defaultLocation = { lat: 20.5937, lng: 78.9629 };
          updateLocation(defaultLocation);
        }
      );
    } else {
      // Browser doesn't support Geolocation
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
                  <p>{address || <CircularProgress /> }</p>
                  <small>
                    {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
                  </small>
                </div>
              </InfoWindow>
            )}
          </Marker>
        )}
      </GoogleMap>
    </LoadScript>
  );
};

export default DraggableMap;
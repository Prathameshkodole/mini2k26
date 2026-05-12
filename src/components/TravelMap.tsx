import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const createIcon = (color: string) =>
  new L.DivIcon({
    className: "custom-marker",
    html: `<div style="background:${color};width:12px;height:12px;border-radius:50%;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -10],
  });

const activityIcon = createIcon("#14b8a6");
const hotelIcon = createIcon("#6366f1");
const restaurantIcon = createIcon("#f97316");

export interface MapPin {
  lat: number;
  lng: number;
  name: string;
  type: "activity" | "hotel" | "restaurant";
  description?: string;
}

function FitBounds({ pins }: { pins: MapPin[] }) {
  const map = useMap();
  useEffect(() => {
    if (pins.length > 0) {
      const bounds = L.latLngBounds(pins.map((p) => [p.lat, p.lng]));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [pins, map]);
  return null;
}

const iconMap = { activity: activityIcon, hotel: hotelIcon, restaurant: restaurantIcon };

const TravelMap = ({ pins }: { pins: MapPin[] }) => {
  if (pins.length === 0) return null;

  const center: [number, number] = [pins[0].lat, pins[0].lng];

  return (
    <div className="rounded-xl overflow-hidden border border-border h-[300px] sm:h-[400px]">
      <MapContainer center={center} zoom={13} className="h-full w-full" scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds pins={pins} />
        {pins.map((pin, i) => (
          <Marker key={i} position={[pin.lat, pin.lng]} icon={iconMap[pin.type]}>
            <Popup>
              <div className="text-sm">
                <strong>{pin.name}</strong>
                {pin.description && <p className="text-xs mt-1">{pin.description}</p>}
                <span className="text-[10px] uppercase text-muted-foreground">{pin.type}</span>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default TravelMap;

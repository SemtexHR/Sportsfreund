import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'


export default function MapView() {
  return (
    <MapContainer center={[48.2082, 16.3738]} zoom={15} minZoom={13} scrollWheelZoom={true} zoomControl={false} zoomAnimation={true} className="w-full h-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
    </MapContainer>
  );
}

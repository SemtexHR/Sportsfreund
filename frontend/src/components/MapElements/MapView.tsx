import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { icon } from "leaflet";
import { UserIcon } from "@heroicons/react/20/solid";
import mapicon from "../../assets/mapicon.svg";

const placeMarkerIcon = icon({
  iconUrl: mapicon,
  iconSize: [32, 42],
  iconAnchor: [16, 42],
  popupAnchor: [0, -42],
});

interface PlacePopUp {
  ortsname: string;
  anwesenheiten: number;
  latitude: number;
  longtitude: number;
}

function PlacePopUp(info: PlacePopUp) {
  return (
    <Marker position={[info.latitude, info.longtitude]} opacity={1} icon={placeMarkerIcon}>
      <Popup closeButton={false} closeOnEscapeKey={true} autoClose={true} className="place-popup">
        <section className="w-80 h-40 flex flex-col bg-white rounded-[5px] p-2">
          <aside className="bg-coral-400 rounded-[5px] w-20 h-6 ml-auto text-white flex flex-row justify-evenly items-center font-poppins">
            <UserIcon className="size-5 shrink-0" />
            {info.anwesenheiten}
          </aside>
          <div className="w-full h-6/10 flex flex-col mt-auto">
            <h1 className="text-black font-poppins text-lg">{info.ortsname}</h1>
            <button className="btn w-full h-4/10 text-white mt-auto mb-2">Details Anzeigen</button>
          </div>
        </section>
      </Popup>
    </Marker>
  );
}

export default function MapView() {
  return (
    <MapContainer
      center={[48.2082, 16.3738]}
      zoom={15}
      minZoom={13}
      scrollWheelZoom={true}
      zoomControl={false}
      zoomAnimation={true}
      className="w-full h-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <PlacePopUp
        ortsname="Gotteshaus"
        anwesenheiten={1050}
        latitude={48.1904}
        longtitude={16.398}
      />
    </MapContainer>
  );
}

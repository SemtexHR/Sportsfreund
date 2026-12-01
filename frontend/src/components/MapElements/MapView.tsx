import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'

interface PlacePopUp {
  ortsname: string,
  anwesenheiten: number
  latitude: number,
  longtitude: number
}

function PlacePopUp(info: PlacePopUp) {
  return (
    <Marker position={[info.latitude, info.longtitude]} opacity={1}>
      <Popup closeButton={false} closeOnEscapeKey={true} autoClose={true}>
          <div className='bg-white rounded-[5px] w-60 h-30 flex flex-col'>
          <h1 className='text-black font-poppins text-md mt-auto mb-auto'>{info.ortsname}</h1>
            <button className='btn w-9/10 h-2/10 text-white mt-auto mb-2'>Details Anzeigen</button>
          </div>
      </Popup>
    </Marker>
  )
}


export default function MapView() {
  return (
    <MapContainer center={[48.2082, 16.3738]} zoom={15} minZoom={13} scrollWheelZoom={true} zoomControl={false} zoomAnimation={true} className="w-full h-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <PlacePopUp ortsname='IRRENANSTALT' anwesenheiten={1050} latitude={48.1904} longtitude={16.3980} />
    </MapContainer>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import HeaderGradient from "../../components/header/HeaderGradient";
import MapView from "../../components/MapElements/MapView";

export const Route = createFileRoute("/_app/map")({
  component: Map,
});

function Map() {
  return (
    <div className="fixed inset-0 z-0">
      <div className="absolute inset-x-0 top-0 z-1000">
             <HeaderGradient title="Karte" />
      </div>
      <div className="absolute inset-0">
        <MapView/>
      </div>
    </div>
  );
}

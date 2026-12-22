import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import HeaderGradient from "../../components/header/HeaderGradient";
import MapView from "../../components/MapElements/MapView";
import PlaceSearch from "../../components/search/placeSearch.tsx";

export const Route = createFileRoute("/_app/map")({
  component: Map,
});

function Map() {
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  return (
    <div className="fixed inset-0 z-0">
      <div className="absolute inset-x-0 top-0 z-1000">
        <HeaderGradient title="Karte" />

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Sportplatzsuche öffnen"
          className="absolute left-7 right-5 top-20 flex h-10 items-center justify-between rounded-[5px] border-2 border-torquise-400 bg-white/75 px-2.5 text-left text-sm text-gray-600 backdrop-blur-sm lg:w-1/4 md:left-auto md:top-10 hover:cursor-pointer"
        >
          <span>Suche nach einem Sportplatz</span>
          <SearchIcon />
        </button>
      </div>
      s
      <div className="absolute inset-0">
        <MapView />
      </div>
      <PlaceSearch searchOpen={searchOpen} setSearchOpen={setSearchOpen} />
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import HeaderGradient from "../../components/header/HeaderGradient";
import MapView from "../../components/MapElements/MapView";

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
      <div className="absolute inset-x-0 top-0 z-[1000]">
        <HeaderGradient title="Karte" />

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Sportplatzsuche öffnen"
          className="absolute left-7 right-5 top-20 flex h-10 items-center justify-between rounded-[5px] border-2 border-torquise-400 bg-white/75 px-2.5 text-left text-sm text-gray-600 backdrop-blur-sm md:w-1/4 md:left-auto md:top-10"
        >
          <span>Suche nach einem Sportplatz</span>
          <SearchIcon />
        </button>
      </div>

      <div className="absolute inset-0">
        <MapView />
      </div>

      <section
        role="dialog"
        aria-modal="true"
        aria-label="Sportplatzsuche"
        aria-hidden={!searchOpen}
        inert={!searchOpen}
        className={`fixed inset-0 z-[2000] flex flex-col bg-linear-to-b from-torquise-400 to-[#6aadb7] px-7 pt-12 text-white transition-[opacity,transform] duration-300 ease-out ${
          searchOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-2 opacity-0"
        }`}
      >
        <div className="flex items-center justify-between">
          <h1 className="font-jersey text-3xl">Sportplatz suche</h1>

          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Zurück zur Karte"
            className="grid size-7 place-items-center rounded-md bg-coral-400 text-xl font-bold text-white hover:bg-coral-200"
          >
            <span aria-hidden="true">‹</span>
          </button>
        </div>

        <div
          role="search"
          className="mt-3 flex h-10 items-center overflow-hidden rounded-md bg-white/50"
        >
          <input
            ref={searchInputRef}
            type="search"
            placeholder="Suche nach einem Sportplatz"
            aria-label="Suche nach einem Sportplatz"
            className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-gray-700 outline-none placeholder:text-gray-600"
          />
          <button
            type="button"
            aria-label="Suchen"
            className="grid h-full w-10 shrink-0 place-items-center text-coral-400"
          >
            <SearchIcon />
          </button>
        </div>
      </section>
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

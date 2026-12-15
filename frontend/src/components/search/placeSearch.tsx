import { useEffect, useRef, useState } from "react";

export default function PlaceSearch({ searchOpen, setSearchOpen }: Props) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label="Sportplatzsuche"
      aria-hidden={!searchOpen}
      inert={!searchOpen}
      className={`fixed inset-0 z-2000 flex flex-col bg-linear-to-b from-torquise-400 to-[#6aadb7] px-5 pt-6 md:px-10  text-white transition-[opacity,transform] duration-300 ease-out ${
        searchOpen
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      <div className="flex items-center justify-between">
        <h1 className="font-jersey text-[35px] md:text-[40px] lg:text-[50px]">Sportplatz suche</h1>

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
        className="mt-3 flex h-10 items-center overflow-hidden rounded-[5px] bg-white/50 lg:w-1/3 md:ml-auto md:mr-15 md:mt-0"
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

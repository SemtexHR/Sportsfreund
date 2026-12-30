import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import HeaderGradient from "../../components/header/HeaderGradient";
import MapView from "../../components/MapElements/MapView";
import PlaceSearch from "../../components/search/placeSearch.tsx";

export const Route = createFileRoute("/_app/map")({
  component: Map,
});

function Map() {
  const navigate = useNavigate();
  checkToken(navigate);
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

// checkToken():
// This function checks, if there is a token stored in localStorage. If not, it reroutes you to "/auth/signin".
//
// Call this function at the start of the site.


// SPORTPLÄTZE ABFRAGEN: (GET)
// To load nearby places call handleFindPlaces with FindPlacesProps as payload.
//
// FindPlacesProps needs:
//    breitengrad (number)
//    laengengrad (number)
//    umkreis (number)
//
// handleFindPlaces returns an array on PlaceMarkers, which can then be rendered


// SPORTPLÄTZE SUCHEN: (GET)
// To search for places call handleSearchPlaces with SearchPlacesProps as payload.
//
// SearchPlacesProps needs:
//    name (string)
//    breitengrad (number, optional)
//    laengengrad (number, optional)
//    zeit (number, optional)
//
// handleSearchPlaces returns an array of PlaceInfo, which contain all infos about the place


// Every API call checks, if your token is still valid and logs you out, if it is not.



function checkToken(navigate: ReturnType<typeof useNavigate>) {
  const token = localStorage.getItem("auth_token");
  if(!token){
    localStorage.removeItem("auth_token");
    navigate({to: "/auth/signin"});
  }
}

// sportplätze abfragen
interface PlaceMarker {
  id: number;
  name: string;
  breitengrad: number;
  laengengrad: number;
  beschreibung: string;
}

interface FindPlacesResponse {
  success: boolean;
  data?: PlaceMarker[];
  error?: string;
}

interface FindPlacesProps{
  breitengrad: number;
  laengengrad: number;
  umkreis: number;
}

async function handleFindPlaces(
  payload: FindPlacesProps,
  navigate: ReturnType<typeof useNavigate>,
): Promise<PlaceMarker[]> {
  try {
    const result = await FindPlacesRequest(payload, navigate);
    return result.data ?? [];
  } catch (err) {
    throw new Error (err instanceof Error ? err.message : "Es konnten keine Sportplätze geladen werden");
  }
}

async function FindPlacesRequest(
  payload: FindPlacesProps,
  navigate: ReturnType<typeof useNavigate>,
): Promise<FindPlacesResponse> {
  const token = localStorage.getItem("auth_token");

  const url = new URL("/api/sportplaetze", window.location.origin);
  url.searchParams.set("breitengrad", String(payload.breitengrad));
  url.searchParams.set("laengengrad", String(payload.laengengrad));
  url.searchParams.set("umkreis", String(payload.umkreis));

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const body = (await response.json()) as FindPlacesResponse;

  if(!response.ok || !body.success){
    if(response.status === 401) {
      localStorage.removeItem("auth_token");
      navigate({to: "/auth/signin"});
      throw new Error("Sitzung abgelaufen. Bitte erneut einloggen.");
    } else {
      throw new Error(body.error ?? `HTTP-Fehler: ${response.status}`);
    }
  }

  return body;
}

// sportplätze suchen
interface PlaceInfo{
  id: number;
  name: string;
  breitengrad: number;
  laengengrad: number;
  beschreibung: string;
  personen: number;
  entfernung?: number;
}

interface SearchPlacesResponse{
  success: boolean;
  data?: PlaceInfo[];
  error?: string;
}

interface SearchPlacesProps{
  name: string;
  breitengrad?: number;
  laengengrad?: number;
  zeit?: number;
}

async function handleSearchPlaces(
  payload: SearchPlacesProps,
  navigate: ReturnType<typeof useNavigate>,
): Promise<PlaceInfo[]> {
  try {
    const result = await SearchPlacesRequest(payload, navigate);
    return result.data ?? [];
  } catch (err) {
    throw new Error (err instanceof Error ? err.message : "Es konnten keine Sportplätze geladen werden");
  }
}

async function SearchPlacesRequest(
  payload: SearchPlacesProps,
  navigate: ReturnType<typeof useNavigate>,
): Promise<SearchPlacesResponse> {
  const token = localStorage.getItem("auth_token");

  const url = new URL("/api/sportplaetze/suche", window.location.origin);
  url.searchParams.set("name", String(payload.name));
  if(payload.breitengrad !== undefined) url.searchParams.set("breitengrad", String(payload.breitengrad));
  if(payload.laengengrad !== undefined) url.searchParams.set("laengengrad", String(payload.laengengrad));
  if(payload.zeit !== undefined) url.searchParams.set("zeit", String(payload.zeit));

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const body = (await response.json()) as SearchPlacesResponse;

  if(!response.ok || !body.success){
    if(response.status === 401) {
      localStorage.removeItem("auth_token");
      navigate({to: "/auth/signin"});
      throw new Error("Sitzung abgelaufen. Bitte erneut einloggen.");
    } else {
      throw new Error(body.error ?? `HTTP-Fehler: ${response.status}`);
    }
  }

  return body;
}

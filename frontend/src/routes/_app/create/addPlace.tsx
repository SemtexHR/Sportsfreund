import { createFileRoute, useNavigate } from "@tanstack/react-router";
import HeaderGradient from "../../../components/header/HeaderGradient";

export const Route = createFileRoute("/_app/create/addPlace")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <HeaderGradient title="Sportplatz hinzufügen" />
    </div>
  );
}

// checkToken():
// This function checks, if there is a token stored in localStorage. If not, it reroutes you to "/auth/signin"
//
// Call this function at the start of the site.


// SPORTPLÄTZE-REGISTRIEREN: (POST)
// To add a new place call handleAddPlace with AddPlaceProps as payload
//
// AddPlaceProps needs:
//    name (string)
//    beschreibung (string)
//    laengengrad (number)
//    breitengrad (number)
//
// After the new place is added, handleAddPlace reroutes you to "/map"


// Every API call checks, if your token is still valid and logs you out, if it is not.



function checkToken() {
  const navigate = useNavigate();
  const token = localStorage.getItem("auth_token");
  if(!token){
    localStorage.removeItem("auth_token");
    navigate({to: "/auth/signin"});
  }
}

interface AddPlaceProps {
  name: string;
  beschreibung: string;
  laengengrad: number;
  breitengrad: number;
}

interface AddPlaceResponse {
  success: boolean;
  message?: string;
  error?: string;
  data?: {
    id?: string;
  };
}

async function handleAddPlace(payload: AddPlaceProps) {
  const navigate = useNavigate();
  try {
    await addPlaceRequest(payload);
  } catch (err) {
    throw new Error (err instanceof Error ? err.message : "Der Sportplatz konnte nicht hinzugefügt werden");
  }
  navigate({ to: "/map" });
}

async function addPlaceRequest(payload: AddPlaceProps) {
  const apiUrl = "/api/sportplaetze";
  const token = localStorage.getItem("auth_token");
  const navigate = useNavigate();

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const body = (await response.json()) as AddPlaceResponse;

  if (!response.ok || !body.success) {
    if(response.status === 401) {
      localStorage.removeItem("auth_token");
      navigate({to: "/auth/signin"});
      throw new Error("Sitzung abgelaufen. Bitte erneut einloggen.");
    } else {
      throw new Error(body.error ?? `HTTP-Fehler: ${response.status}`);
    }
  }
}

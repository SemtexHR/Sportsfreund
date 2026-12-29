import { createFileRoute, useNavigate } from "@tanstack/react-router";
import HeaderGradient from "../../../components/header/HeaderGradient";

export const Route = createFileRoute("/_app/create/addPlace")({
  component: RouteComponent,
});

// checkToken() prüft, ob ein Token gespeichert ist, leitet an "/auth/signin" weiter, wenn nicht
// handleAddPlace(payload) fügt einen neuen Sportplatz hinzu, verwendet die Daten aus AddPlaceProps

function RouteComponent() {
  return (
    <div>
      <HeaderGradient title="Sportplatz hinzufügen" />
    </div>
  );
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

const navigate = useNavigate();

function checkToken(){
  const token = localStorage.getItem("auth_token");
  if(!token){
    localStorage.removeItem("auth_token");
    navigate({to: "/auth/signin"});
  }
}

async function handleAddPlace(payload: AddPlaceProps) {
  try {
    await addPlaceRequest(payload);
  } catch (err) {
    return "Hinzufügen fehlgeschlagen";
  }
  navigate({ to: "/map" });
}

async function addPlaceRequest(payload: AddPlaceProps) {
  const apiUrl: string = "http://php-apache:8080/api/sportplaetze";
  const token = localStorage.getItem("auth_token");

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  let body: AddPlaceResponse | null = null;
  try {
    body = (await response.json()) as AddPlaceResponse;
  } catch {
    // Kein gültiges JSON im Body
  }

  if (!response.ok) {
    if(response.status === 401) {
      localStorage.removeItem("auth_token");
      navigate({to: "/auth/signin"});
    }
    let message = `Hinzufügen fehlgeschlagen (HTTP ${response.status})`;
    try {
      if (body?.error) message = body.error;
    } catch {
      // Kein JSON im Fehler-Body
    }
    throw new Error(message);
  }
}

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
    throw new Error (err instanceof Error ? err.message : "Der Sportplatz konnte nicht hinzugefügt werden");
  }
  navigate({ to: "/map" });
}

async function addPlaceRequest(payload: AddPlaceProps) {
  const apiUrl: string = "http://localhost:8080/api/sportplaetze";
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

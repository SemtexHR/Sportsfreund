import { createFileRoute, useNavigate } from "@tanstack/react-router";
import HeaderGradient from "../../../components/header/HeaderGradient";

export const Route = createFileRoute("/_app/place/placeDetail")({
  component: RouteComponent,
});

function RouteComponent() {
	return (
    <div>
      <HeaderGradient title="Sportplatz Details" />
    </div>
  );
}

// checkToken():
// This function checks, if there is a token stored in localStorage. If not, it reroutes you to "/auth/signin".
//
// Call this function at the start of the site.


// ANWESENHEIT ABFRAGEN: (GET)
// To get attendance info call handleGetAttendance with GetAttendanceProps as payload.
//
// GetAttendanceProps needs:
//    id (number)
//    zeit (string, optional)
//
// handleGetAttendance returns an Attendance object with the requested attendance data


// ANWESENHEIT HINZUFÜGEN: (POST)
// To add attendance call handleAddAttendance with AddAttendanceProps as payload.
//
// AddAttendanceProps needs:
//    id (number)
//    von (string)
//    bis (string)


// ANWESENHEIT LÖSCHEN: (DELETE)
// To delete attendance call handleDeleteAttendance with DeleteAttendanceProps as payload.
//
// DeleteAttendanceProps needs:
//    id (number)
//    von (string)
//    bis (string)


// Every API call checks, if your token is still valid and logs you out, if it is not.



function checkToken() {
  const navigate = useNavigate();
	const token = localStorage.getItem("auth_token");
	if(!token){
		localStorage.removeItem("auth_token");
		navigate({to: "/auth/signin"});
	}
}

// anwesenheit abfragen
interface Attendance{
	id: number;
	zeit: string;
	personen: number;
}

interface GetAttendanceResponse{
  success: boolean;
  data?: Attendance;
  error?: string;
}

interface GetAttendanceProps{
	id: number;
	zeit?: string;
}

async function handleGetAttendance(payload: GetAttendanceProps): Promise<Attendance>{
  try {
    const result = await getAttendanceRequest(payload);
    return result.data as Attendance;
  } catch (err) {
    throw new Error (err instanceof Error ? err.message : "Es konnte keine Anwesenheit ermittelt werden!");
  }
}

async function getAttendanceRequest(payload: GetAttendanceProps): Promise<GetAttendanceResponse>{
  const token = localStorage.getItem("auth_token");
  const navigate = useNavigate();

  const url = new URL("/api/anwesenheit", window.location.origin);
  url.searchParams.set("id", String(payload.id));
  if(payload.zeit !== undefined) url.searchParams.set("zeit", String(payload.zeit));

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const body = (await response.json()) as GetAttendanceResponse;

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

// anwesenheit hinzufügen
interface AddAttendanceResponse{
  success: boolean;
  message?: string;
  error?: string;
}

interface AddAttendanceProps{
	id: number;
	von: string;
	bis: string;
}

async function handleAddAttendance(payload: AddAttendanceProps) {
  try {
    await addAttendanceRequest(payload);
  } catch (err) {
    throw new Error (err instanceof Error ? err.message : "Die Anwesenheit konnte nicht hinzugefügt werden");
  }
}

async function addAttendanceRequest(payload: AddAttendanceProps) {
  const apiUrl = "/api/anwesenheit";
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

  const body = (await response.json()) as AddAttendanceResponse;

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

// anwesenheit löschen
interface DeleteAttendanceResponse {
  success: boolean;
  message?: string;
  error?: string;
}

interface DeleteAttendanceProps{
	id: number;
	von: string;
	bis: string;
}

async function handleDeleteAttendance(payload: DeleteAttendanceProps) {
  try {
    await deleteAttendanceRequest(payload);
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : "Löschen fehlgeschlagen");
  }
}

async function deleteAttendanceRequest(payload: DeleteAttendanceProps){
  const apiUrl = "/api/anwesenheit";
  const token = localStorage.getItem("auth_token");
  const navigate = useNavigate();

  const response = await fetch(apiUrl, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
			"Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
		body: JSON.stringify(payload),
  });

  let body = (await response.json()) as DeleteAttendanceResponse;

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

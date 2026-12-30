import { createFileRoute, useNavigate } from "@tanstack/react-router";
import HeaderGradient from "../../../components/header/HeaderGradient";

export const Route = createFileRoute("/_app/profile/profileSettings")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <HeaderGradient title="Profil" />
    </div>
  );
}

// checkToken():
// This function checks, if there is a token stored in localStorage. If not, it reroutes you to "/auth/signin".
//
// Call this function at the start of the site.


// LOGOUT: (POST)
// To log the current user out call handleLogout() (no payload needed).
//
// After logging out (and removing "auth_token" from localStorage), handleLogout reroutes you to "/auth/signin".


// PASSWORT ÄNDERN: (POST)
// To change the password call handleChangePassword with ChangePasswordProps as payload.
//
// ChangePasswordProps needs:
//    old_password (string)
//    new_password (string)


// ACCOUNT LÖSCHEN: (DELETE)
// To delete the current user account call handleDeleteUser() (no payload needed).
//
// After deleting the account (and removing "auth_token" from localStorage), handleDeleteUser reroutes you to "/auth/signin".


// Every API call checks, if your token is still valid and logs you out, if it is not.

const navigate = useNavigate();

function checkToken(){
  const token = localStorage.getItem("auth_token");
  if(!token){
    localStorage.removeItem("auth_token");
    navigate({to: "/auth/signin"});
  }
}

// logout
interface LogoutResponse {
  success: boolean;
  message?: string;
  error?: string;
}

async function handleLogout() {
  try {
    await logoutRequest();
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : "Logout fehlgeschlagen");
  }

  navigate({ to: "/auth/signin" });
}

async function logoutRequest(){
  const apiUrl: string = "http://localhost:8080/api/user/logout";
  const token = localStorage.getItem("auth_token");

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const body = (await response.json()) as LogoutResponse;

  if (!response.ok || !body.success) {
    if(response.status === 401) {
      localStorage.removeItem("auth_token");
      navigate({to: "/auth/signin"});
      throw new Error("Sitzung abgelaufen. Bitte erneut einloggen.");
    } else {
      throw new Error(body.error ?? `HTTP-Fehler: ${response.status}`);
    }
  }

  localStorage.removeItem("auth_token");
}

// passwort ändern
interface ChangePasswordProps {
  old_password: string;
  new_password: string;
}

interface ChangePasswordResponse {
  success: boolean;
  message?: string;
  error?: string;
}

async function handleChangePassword(payload: ChangePasswordProps) {
  try {
    await changePasswordRequest(payload);
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : "Passwort-Änderung fehlgeschlagen");
  }
}

async function changePasswordRequest(payload: ChangePasswordProps){
  const apiUrl: string = "http://localhost:8080/api/user/changepw";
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

  const body = (await response.json()) as ChangePasswordResponse;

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

// account löschen
interface DeleteUserResponse {
  success: boolean;
  message?: string;
  error?: string;
}

async function handleDeleteUser() {
  try {
    await deleteUserRequest();
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : "Löschen fehlgeschlagen");
  }

  navigate({ to: "/auth/signin" });
}

async function deleteUserRequest(){
  const apiUrl: string = "http://localhost:8080/api/user";
  const token = localStorage.getItem("auth_token");

  const response = await fetch(apiUrl, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  let body = (await response.json()) as DeleteUserResponse;
  
  if (!response.ok || !body.success) {
    if(response.status === 401) {
      localStorage.removeItem("auth_token");
      navigate({to: "/auth/signin"});
      throw new Error("Sitzung abgelaufen. Bitte erneut einloggen.");
    } else {
      throw new Error(body.error ?? `HTTP-Fehler: ${response.status}`);
    }
  }

  localStorage.removeItem("auth_token");
}
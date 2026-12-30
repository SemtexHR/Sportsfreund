import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import HeaderGradient from "../../../components/header/HeaderGradient";
import InputComponent from "../../../components/input/InputComponent";

export const Route = createFileRoute("/_app/profile/profileSettings")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  checkToken(navigate);
  return (
    <div className="w-full h-full">
      <HeaderGradient title="Profil" />

      <section className="flex flex-col w-9/10">
        <h2 className="text-[24px] font-jersey px-5 md:px-10 md:text-[32px] lg:text-[48px]">Benutzer Informationen</h2>
        <div className="w-full flex justify-evenly">
          <button className="btnsec w-1/3 h-10" onClick={() => {}}>
            Passwort ändern
          </button>
          <button className="btnsec w-1/3 h-10" onClick={() => {
            handleLogout(navigate)
          }}>
            Abmelden
          </button>
        </div>

        <div>
          <h2 className="text-[24px] font-jersey px-5 md:px-10 md:text-[32px] lg:text-[48px]">Benutzerkonto Verwaltung</h2>
        </div>
      </section>

    </div>
  );
}


function PasswordChangePopUp({ onClose, navigate }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  return (
    <div className="z-1000 ">
      <InputComponent name="Altes Passwort" placeholder="Altes Passwort" inp={oldPassword} inpSetter={setOldPassword} />
      <InputComponent name="Neues Passwort" placeholder="Neues Passwort" inp={newPassword} inpSetter={setNewPassword} />
      <button className="btnsec" onClick={() => {
        handleChangePassword({ old_password: oldPassword, new_password: newPassword }, navigate)
      }}>
        Passwort ändern
      </button>
      <button onClick={() => onClose(false)}>Schliessen</button>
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



function checkToken(
  navigate: ReturnType<typeof useNavigate>
) {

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

async function handleLogout(
  navigate: ReturnType<typeof useNavigate>
) {
  try {
    await logoutRequest(navigate);
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : "Logout fehlgeschlagen");
  }

  navigate({ to: "/auth/signin" });
}

async function logoutRequest(
  navigate: ReturnType<typeof useNavigate>
){
  const apiUrl = "/api/user/logout";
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

async function handleChangePassword(payload: ChangePasswordProps, navigate: ReturnType<typeof useNavigate>) {
  try {
    await changePasswordRequest(payload, navigate);
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : "Passwort-Änderung fehlgeschlagen");
  }
}

async function changePasswordRequest(payload: ChangePasswordProps, navigate: ReturnType<typeof useNavigate>) {
  const apiUrl = "/api/user/changepw";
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

async function handleDeleteUser(navigate: ReturnType<typeof useNavigate>) {
  try {
    await deleteUserRequest(navigate);
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : "Löschen fehlgeschlagen");
  }

  navigate({ to: "/auth/signin" });
}

async function deleteUserRequest(navigate: ReturnType<typeof useNavigate>) {
  const apiUrl = "/api/user";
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

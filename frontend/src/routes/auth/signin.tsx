import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import WaveMarquee from "../../components/wave/WaveText.tsx";
import InputComponent from "../../components/input/InputComponent.tsx";
import { useState } from "react";


export const Route = createFileRoute("/auth/signin")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const [username, setUserName] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  if(localStorage.getItem("auth_token") !== null) {
    navigate({ to: "/map" });
  }

  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-linear-to-b from-torquise-400 from-0% to-40% to-white">
      <WaveMarquee
        toptext={"LOGIN"}
        bottomtext={"SPORTSFREUND"}
        durationtop={2}
        durationbottom={4}
        counttop={500}
        countbottom={500}
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleLogin({ username, password }, navigate).catch((err) => {
            console.error("Login fehlgeschlagen", err);
          });
        }}
        className="flex flex-col w-full items-center gap-y-5 pt-[clamp(18rem,44vh,24rem)] md:w-2/3 lg:w-2/4 lg:pt-96 md:mx-auto"
      >
        <InputComponent name="Benutzername" placeholder="Benutzernamen eingeben" inp={username} inpSetter={setUserName} />
        <InputComponent name="Passwort" placeholder="Passwort eingeben" inp={password} inpSetter={setPassword} />
        <div className="mt-16 flex w-full flex-col items-center gap-y-5 md:flex-row md:justify-center md:gap-x-30 md:gap-y-0">
          <button type="submit"
            className="btn px-6 py-3 w-9/10 md:w-4/10 lg:3/10
                text-center text-white cursor-pointer transition-all"
          >
              Anmelden
          </button>
          <Link
            to="/auth/signup"
            className=" btnsec px-6 py-3 w-9/10 md:w-4/10 lg:3/10
                text-center text-white hover:text-black  transition-all"
          >
            Regitrieren
          </Link>
        </div>
      </form>
    </div>
  );
}

// LOGIN: (POST)
// To login call handleLogin with LoginProps as payload
//
// LoginProps needs:
//    username (string)
//    password (string)
//
// After the login handleLogin sets "auth_token" in localStorage and reroutes you to "/map"

interface LoginProps {
  username: string;
  password: string;
}

interface LoginApiResponse {
  success: boolean;
  message?: string;
  error?: string;
  data?: {
    token?: string;
  };
}



async function handleLogin(
  payload: LoginProps,
  navigate: ReturnType<typeof useNavigate>,
) {
  let token;
  try {
    token = await loginRequest(payload);
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : "Login fehlgeschlagen");
  }

  localStorage.setItem("auth_token", token);
  navigate({ to: "/map" });
}

async function loginRequest(payload: LoginProps): Promise<string> {
  const apiUrl = "/api/user/login";

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const body = (await response.json()) as LoginApiResponse;
  const token = body?.data?.token;

  if (!response.ok || !token || !body.success) {
    throw new Error(body.error ?? `HTTP-Fehler: ${response.status}`);
  }

  return token;
}

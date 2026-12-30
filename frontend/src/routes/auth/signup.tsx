import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import WaveMarquee from "../../components/wave/WaveText.tsx";
import InputComponent from "../../components/input/InputComponent.tsx";
import { useState } from "react";

export const Route = createFileRoute("/auth/signup")({
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-linear-to-b from-torquise-400 from-0% to-40% to-white">
      <WaveMarquee
        toptext={"REGISTRIEREN"}
        bottomtext={"WÄHLEN SIE IHREN BENUTZERNAMEN UND PASSWORT AUS "}
        durationtop={4}
        durationbottom={14}
        counttop={500}
        countbottom={100}
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSignUp({ username, password }, navigate).catch((err) => {
            console.error("Registrierung fehlgeschlagen", err);
          });
        }}
        className="flex flex-col w-full items-center gap-y-5 pt-[clamp(18rem,44vh,24rem)] md:w-2/3 lg:w-2/4 lg:pt-96 md:mx-auto"
      >
        <InputComponent name="Benutzername" placeholder="Benutzernamen eingeben" inp={username} inpSetter={setUsername} />
        <InputComponent name="Passwort" placeholder="Passwort eingeben" inp={password} inpSetter={setPassword} />
        <p className="mr-auto ml-6 text-gray-600">
          Passwort Kriterien:<br/>

          {"\u2022"} 6-10 Zeichen<br/>
          {"\u2022"} 1 Sonderzeichen<br/>
          {"\u2022"} 1 Großbuchstabe
        </p>
        <div className="mt-16 flex w-full flex-col items-center gap-y-5 md:flex-row md:justify-center md:gap-x-30 md:gap-y-0">
          <button type="submit"
            className="btn px-6 py-3 w-9/10 md:w-4/10 lg:3/10
                text-center text-white cursor-pointer transition-all"
          >
              Registrieren
          </button>
          <Link
            to="/auth/signin"
            className=" btnsec px-6 py-3 w-9/10 md:w-4/10 lg:3/10
                text-center text-white hover:text-black  transition-all"
          >
            Zurück zur Anmeldung
          </Link>
        </div>
      </form>
    </div>
  );
}

// SIGN UP: (POST)
// To login call handleSignUp with SignUpProps as payload
//
// SignUpProps needs:
//    username (string)
//    password (string)
//
// After the sign up handleSignUp reroutes you to "/auth/signin"

interface SignUpProps {
  username: string;
  password: string;
}

interface SignUpApiResponse {
  success: boolean;
  message?: string;
  error?: string;
}



async function handleSignUp(
  payload: SignUpProps,
  navigate: ReturnType<typeof useNavigate>,
) {
  let signedUp;

  console.log("SignUp request", payload);
  try {
    signedUp = await signUpRequest(payload);
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : "SignUp fehlgeschlagen");
  }

  if (signedUp) {
    navigate({ to: "/map" });
  }
}

async function signUpRequest(payload: SignUpProps): Promise<boolean> {
  const apiUrl = "/api/user";

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const body = (await response.json()) as SignUpApiResponse;

  if (!response.ok || !body.success) {
    throw new Error(body.error ?? `HTTP-Fehler: ${response.status}`);
  }

  return true;
}

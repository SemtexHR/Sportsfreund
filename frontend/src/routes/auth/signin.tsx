import { createFileRoute, Link } from "@tanstack/react-router";
import WaveMarquee from "../../components/wave/WaveText.tsx";
import InputComponent from "../../components/input/InputComponent.tsx";
import { useState } from "react";


export const Route = createFileRoute("/auth/signin")({
  component: RouteComponent,
});

function RouteComponent() {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");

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
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col w-full items-center gap-y-5 pt-[clamp(18rem,44vh,24rem)] md:w-2/3 lg:w-2/4 lg:pt-96 md:mx-auto"
      >
        <InputComponent name="Benutzername" placeholder="Benutzernamen eingeben" inp={username} inpSetter={setUsername} />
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

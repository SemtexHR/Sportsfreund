import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/auth/signin")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="bg-linear-to-b from-torquise-400 from-0% to-40% to-white  w-full h-full">
      <h1>Login </h1>
    </div>
  );
}

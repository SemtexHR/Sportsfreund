import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/auth/signin")({
  component: RouteComponent,
});

function RouteComponent() {
  const [username, setUserName] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  return (
    <div className="bg-linear-to-b from-torquise-400 from-0% to-40% to-white  w-full h-full">
      <h1>Login </h1>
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

const navigate = useNavigate();

async function handleLogin(payload: LoginProps) {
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
  const apiUrl: string = "http://localhost:8080/api/user/login";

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

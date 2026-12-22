import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/auth/signin")({
  component: RouteComponent,
});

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
    return err instanceof Error ? err.message : "Login fehlgeschlagen";
  }

  localStorage.setItem("auth_token", token);
  navigate({ to: "/map" });
}

async function loginRequest(payload: LoginProps): Promise<string> {
  const apiUrl: string = "http://php-apache:8080/api/user/login";

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  let body: LoginApiResponse | null = null;
  try {
    body = (await response.json()) as LoginApiResponse;
  } catch {
    // Kein gültiges JSON im Body
  }

  const token = body?.data?.token;

  if (!response.ok || !token) {
    let message = `Login fehlgeschlagen (HTTP ${response.status})`;
    try {
      if (body?.error) message = body.error;
    } catch {
      // Kein JSON im Fehler-Body
    }
    throw new Error(message);
  }

  return token;
}

function RouteComponent() {
  const [username, setUserName] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  return (
    <div className="bg-linear-to-b from-torquise-400 from-0% to-40% to-white  w-full h-full">
      <h1>Login </h1>
    </div>
  );
}

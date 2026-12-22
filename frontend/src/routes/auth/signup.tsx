import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/auth/signup")({
  component: RouteComponent,
});

interface SignUpProps {
  username: string;
  password: string;
}

interface SignUpApiResponse {
  success: boolean;
  message?: string;
  error?: string;
}

const navigate = useNavigate();

async function handleSignUp(payload: SignUpProps) {
  let signedUp;
  try {
    signedUp = await signUpRequest(payload);
  } catch (err) {
    return err instanceof Error ? err.message : "SignUp fehlgeschlagen";
  }
  if (signedUp) {
    navigate({ to: "/auth/signin" });
  }
}

async function signUpRequest(payload: SignUpProps): Promise<boolean> {
  const apiUrl: string = "http://php-apache:8080/api/user";

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  let body: SignUpApiResponse | null = null;
  try {
    body = (await response.json()) as SignUpApiResponse;
  } catch {
    // Kein gültiges JSON im Body
  }

  if (!response.ok) {
    let message = `SignUp fehlgeschlagen (HTTP ${response.status})`;
    try {
      if (body?.error) message = body.error;
    } catch {
      // Kein JSON im Fehler-Body
    }
    throw new Error(message);
  }

  return true;
}

function RouteComponent() {
  return <div>Hello "/auth/signup"!</div>;
}

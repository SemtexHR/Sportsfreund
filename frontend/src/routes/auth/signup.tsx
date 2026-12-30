import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/auth/signup")({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/auth/signup"!</div>;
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

const navigate = useNavigate();

async function handleSignUp(payload: SignUpProps) {
  let signedUp;
  try {
    signedUp = await signUpRequest(payload);
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : "SignUp fehlgeschlagen");
  }

  if (signedUp) {
    navigate({ to: "/auth/signin" });
  }
}

async function signUpRequest(payload: SignUpProps): Promise<boolean> {
  const apiUrl: string = "http://localhost:8080/api/user";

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
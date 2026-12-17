"use client";

import { Suspense } from "react";
import { EmailPasswordForm } from "./email-password-form";

/** Sign in with email and password, or Google. */
export function UserAuthForm() {
  return (
    <Suspense>
      <EmailPasswordForm mode="login" />
    </Suspense>
  );
}

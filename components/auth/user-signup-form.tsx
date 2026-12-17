"use client";

import { Suspense } from "react";
import { EmailPasswordForm } from "./email-password-form";

/** Create an account with email and password, or Google. */
export function UserSignupForm() {
  return (
    <Suspense>
      <EmailPasswordForm mode="signup" />
    </Suspense>
  );
}

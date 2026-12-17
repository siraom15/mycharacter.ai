import { Metadata } from "next";
import Link from "next/link";

import { UserAuthForm } from "@/components/auth/user-auth-form";
import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = {
  title: "Login | MyCharacter.AI",
  description: "Sign in to MyCharacter.AI to create stories and characters.",
};

export default function AuthenticationPage() {
  return (
    <AuthShell
      title="Signin to MyCharacter.AI"
      description="Continue with your email or Google to get started."
      portrait={{ src: "/img/demo1.png", alt: "Marry, a character made with MyCharacter.AI" }}
      footer={
        <>
          By clicking continue, you agree to our{" "}
          <Link href="/terms" className="link whitespace-nowrap">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="link whitespace-nowrap">
            Privacy Policy
          </Link>
          .
        </>
      }
    >
      <UserAuthForm />
    </AuthShell>
  );
}

import { Metadata } from "next";
import Link from "next/link";

import { UserSignupForm } from "@/components/auth/user-signup-form";
import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = {
  title: "Signup | MyCharacter.AI",
  description: "Create a MyCharacter.AI account to make stories and characters.",
};

export default function SignupPage() {
  return (
    <AuthShell
      title="Signup to MyCharacter.AI"
      description="Continue with your email or Google to get started."
      portrait={{ src: "/img/demo2.png", alt: "Marry in the forest, a character made with MyCharacter.AI" }}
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
      <UserSignupForm />
    </AuthShell>
  );
}

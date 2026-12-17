import { Suspense } from "react";
import { Metadata } from "next";
import { WelcomeFlow } from "@/components/onboarding/welcome-flow";

export const metadata: Metadata = {
  title: "Welcome | MyCharacter.AI",
  description: "Set up your MyCharacter.AI profile and start your first story.",
};

export default function WelcomePage() {
  return (
    <Suspense>
      <WelcomeFlow />
    </Suspense>
  );
}

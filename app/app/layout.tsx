import { Sidebar } from "@/components/ui/sidebar";
import { createClient } from "@/utils/supabase/server";
import { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "App | MyCharacter.AI",
  description: "Create your own character with AI technology",
};

const WELCOME = "/app/welcome";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/auth/login");
  }

  // New accounts go through the welcome flow once (finishing or skipping it sets onboarded_at).
  const path = headers().get("x-pathname") ?? "";
  const onWelcome = path.startsWith(WELCOME);
  if (!onWelcome) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("onboarded_at")
      .eq("id", user.id)
      .maybeSingle();
    // On an error (for example the onboarding migration not applied yet) let the person in rather than loop.
    if (!error && !profile?.onboarded_at) {
      return redirect(`${WELCOME}?next=${encodeURIComponent(path || "/app/my-story")}`);
    }
  }

  if (onWelcome) {
    // A focused flow: no sidebar until the person is set up.
    return <div className="min-h-dvh">{children}</div>;
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
      <Sidebar />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

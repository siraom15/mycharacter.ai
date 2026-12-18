import { Sidebar } from "@/components/ui/sidebar";
import { Navbar } from "@/components/ui/navbar";
import { SessionProvider } from "@/components/auth/session-context";
import { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "App | MyCharacter.AI",
  description: "Create your own character with AI technology",
};

/**
 * The middleware has already verified the session (and the welcome-flow state) for every /app
 * request and passes the user on in x-user-id, so this layout makes no Supabase calls.
 * Signed-out visitors only get this far on public pages (a story, all stories, the gallery).
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const h = headers();
  const signedIn = !!h.get("x-user-id");
  const path = h.get("x-pathname") ?? "/app/all-story";

  if (!signedIn) {
    const isPublic = path.startsWith("/app/story/") || /^\/app\/(all-story|characters)(\?|$)/.test(path);
    if (!isPublic) redirect(`/auth/login?next=${encodeURIComponent(path)}`);
    return (
      <SessionProvider signedIn={false}>
        <Navbar
          isLoggedIn={false}
          action={{ href: `/auth/login?next=${encodeURIComponent(path)}`, label: "Sign in" }}
          className="sticky top-0"
        />
        <div className="min-w-0">{children}</div>
      </SessionProvider>
    );
  }

  if (path.startsWith("/app/welcome")) {
    // A focused flow: no sidebar until the person is set up.
    return (
      <SessionProvider signedIn>
        <div className="min-h-dvh">{children}</div>
      </SessionProvider>
    );
  }

  return (
    <SessionProvider signedIn>
      <div className="min-h-dvh lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
        <Sidebar />
        <div className="min-w-0">{children}</div>
      </div>
    </SessionProvider>
  );
}

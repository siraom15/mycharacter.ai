import Link from "next/link";

export default function ErrorPage() {
  return (
    <div className="container flex min-h-dvh flex-col items-start justify-center gap-6">
      <h1 className="text-display-s">Sorry, something went wrong</h1>
      <Link href="/auth/login" className="btn btn--primary">
        Back to sign in
      </Link>
    </div>
  );
}

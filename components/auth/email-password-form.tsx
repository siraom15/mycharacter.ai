"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Icons } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { ButtonLoading } from "@/components/ui/button-loading";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { login } from "@/app/auth/login/action";
import { signup } from "@/app/auth/signup/action";
import { safeNext } from "@/lib/auth/redirect";

type Mode = "login" | "signup";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 6;

// Messages for ?error= values set by /auth/google and /auth/callback.
const URL_ERRORS: Record<string, string> = {
  google_disabled: "Google sign-in isn't set up for this site yet. Use your email and password for now.",
  google_failed: "We couldn't start Google sign-in. Please try again, or use your email.",
  callback_failed: "That sign-in link didn't work or has expired. Please sign in again.",
};

function validate(mode: Mode, name: "email" | "password", value: string): string | null {
  if (name === "email") {
    if (!value.trim()) return "Enter your email.";
    if (!EMAIL_RE.test(value.trim())) return "Enter an email like name@example.com.";
  } else {
    if (!value) return "Enter your password.";
    if (mode === "signup" && value.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters.`;
  }
  return null;
}

/** Email and password sign-in or sign-up, with errors shown at the field when you leave it. */
export function EmailPasswordForm({ mode }: { mode: Mode }) {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));

  const [values, setValues] = React.useState({ email: "", password: "" });
  const [errors, setErrors] = React.useState<{ email?: string | null; password?: string | null }>({});
  const [formError, setFormError] = React.useState<string | null>(URL_ERRORS[params.get("error") ?? ""] ?? null);
  const [confirmSent, setConfirmSent] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isLoadingGoogle, setIsLoadingGoogle] = React.useState(false);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const passwordRef = React.useRef<HTMLInputElement>(null);

  const onChange = (name: "email" | "password") => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setValues((v) => ({ ...v, [name]: value }));
    // Clear an error as soon as the value becomes valid; never add one while typing.
    if (errors[name] && !validate(mode, name, value)) setErrors((er) => ({ ...er, [name]: null }));
  };
  const onBlur = (name: "email" | "password") => () => {
    if (values[name]) setErrors((er) => ({ ...er, [name]: validate(mode, name, values[name]) }));
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = {
      email: validate(mode, "email", values.email),
      password: validate(mode, "password", values.password),
    };
    setErrors(found);
    if (found.email || found.password) {
      (found.email ? emailRef : passwordRef).current?.focus();
      return;
    }
    setFormError(null);
    setIsLoading(true);
    const data = new FormData(e.currentTarget);
    data.set("next", next);
    try {
      // On success both actions redirect from the server: Next.js renders the app page in the
      // same response and the call resolves with no result. Keep the button busy until it shows.
      if (mode === "login") {
        const result = await login(data);
        if (!result) return;
        setFormError(result.errorMessage);
      } else {
        const result = await signup(data);
        if (!result) return;
        if (result.status === "error") setFormError(result.errorMessage);
        else setConfirmSent(true);
      }
      setIsLoading(false);
    } catch {
      setFormError("We couldn't reach the server. Check your connection and try again.");
      setIsLoading(false);
    }
  };

  if (confirmSent) {
    return (
      <div className="paper-2 flex flex-col gap-3 rounded-card p-6" role="status">
        <p className="text-title font-semibold leading-tight">Check your email</p>
        <p className="text-ink-2">
          We sent a link to <strong>{values.email}</strong>. Open it on this device to finish signing up.
        </p>
      </div>
    );
  }

  const isLogin = mode === "login";
  return (
    <div className="grid gap-6">
      <form className="flex flex-col gap-5" onSubmit={submit} noValidate>
        <div className="grid w-full gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            ref={emailRef}
            className="min-h-[52px]"
            type="email"
            name="email"
            id="email"
            autoComplete="email"
            inputMode="email"
            required
            value={values.email}
            onChange={onChange("email")}
            onBlur={onBlur("email")}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          <p id="email-error" className="min-h-[1lh] text-sm text-[var(--color-error)]">
            {errors.email}
          </p>
        </div>
        <div className="grid w-full gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            ref={passwordRef}
            className="min-h-[52px]"
            type="password"
            id="password"
            name="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            required
            value={values.password}
            onChange={onChange("password")}
            onBlur={onBlur("password")}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? "password-error" : isLogin ? undefined : "password-hint"}
          />
          <p
            id={errors.password ? "password-error" : "password-hint"}
            className={errors.password ? "min-h-[1lh] text-sm text-[var(--color-error)]" : "min-h-[1lh] text-sm text-ink-soft"}
          >
            {errors.password ?? (isLogin ? "" : `At least ${MIN_PASSWORD} characters.`)}
          </p>
        </div>
        {formError && (
          <p className="rounded-stock bg-paper-2 p-4 text-[var(--color-error)]" role="alert">
            {formError}
          </p>
        )}
        <ButtonLoading type="submit" isLoading={isLoading} size="lg" className="w-full">
          {isLogin ? "Sign in" : "Sign Up"}
        </ButtonLoading>
        <p className="text-ink-2">
          {isLogin ? "Don't have an account?" : "Already signup?"}{" "}
          <Link
            href={`${isLogin ? "/auth/signup" : "/auth/login"}${params.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`}
            className="link"
          >
            {isLogin ? "Sign up" : "Sign In"}
          </Link>
        </p>
      </form>
      <Separator />
      <form action="/auth/google" method="post" onSubmit={() => setIsLoadingGoogle(true)}>
        <input type="hidden" name="next" value={next} />
        <Button type="submit" variant="outline" size="lg" className="w-full" disabled={isLoadingGoogle} aria-busy={isLoadingGoogle || undefined}>
          {isLoadingGoogle ? (
            <Icons.spinner className="h-5 w-5 motion-safe:animate-spin" aria-hidden="true" />
          ) : (
            <Icons.google className="h-5 w-5" aria-hidden="true" />
          )}
          Continue with Google
        </Button>
      </form>
    </div>
  );
}

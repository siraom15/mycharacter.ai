"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Icons } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Separator } from "../ui/separator";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import Link from "next/link";
import { signup } from "@/app/auth/signup/action";
import { useToast } from "../ui/use-toast";
import { ButtonLoading } from "../ui/button-loading";

interface UserAuthFormProps extends React.HTMLAttributes<HTMLDivElement> {}

export function UserSignupForm({ className, ...props }: UserAuthFormProps) {
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [isLoadingGoogle, setIsLoadingGoogle] = React.useState<boolean>(false);

  const { toast } = useToast();

  const formSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const result = await signup(new FormData(e.currentTarget));
    if (result?.errorMessage) {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.errorMessage,
      });
    } else {
      toast({
        variant: "default",
        title: "Success",
        description: "Signup successful, Please check your email to verify.",
      });
    }
    setIsLoading(false);
  };
  return (
    <div className={cn("grid gap-6", className)} {...props}>
      <form className="flex flex-col gap-5" onSubmit={formSignup}>
        <div className="grid w-full gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            className="min-h-[52px]"
            type="email"
            name="email"
            id="email"
            autoComplete="email"
            required
          />
        </div>
        <div className="grid w-full gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            className="min-h-[52px]"
            type="password"
            id="password"
            name="password"
            autoComplete="new-password"
            required
          />
        </div>
        <div className="grid w-full gap-2">
          <ButtonLoading type="submit" isLoading={isLoading} size="lg" className="w-full">
            Sign Up
          </ButtonLoading>
        </div>

        <p className="text-ink-2">
          Already signup?{" "}
          <Link href="/auth/login" className="link">
            Sign In
          </Link>
        </p>
      </form>
      <Separator />
      <Button type="button" variant="outline" size="lg" className="w-full" disabled={isLoadingGoogle}>
        {isLoadingGoogle ? (
          <Icons.spinner className="h-5 w-5 motion-safe:animate-spin" aria-hidden="true" />
        ) : (
          <Icons.google className="h-5 w-5" aria-hidden="true" />
        )}
        Continue with Google
      </Button>
    </div>
  );
}

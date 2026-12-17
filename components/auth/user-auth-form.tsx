"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Icons } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Separator } from "../ui/separator";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { login } from "@/app/auth/login/action";
import Link from "next/link";
import { ButtonLoading } from "../ui/button-loading";
import { useToast } from "../ui/use-toast";
import { redirect, useRouter } from "next/navigation";

interface UserAuthFormProps extends React.HTMLAttributes<HTMLDivElement> {}

export function UserAuthForm({ className, ...props }: UserAuthFormProps) {
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [isLoadingGoogle, setIsLoadingGoogle] = React.useState<boolean>(false);
  const { toast } = useToast();
  const router = useRouter();

  const formLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const { errorMessage } = await login(new FormData(e.currentTarget));
    setIsLoading(false);
    if (errorMessage) {
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    } else {
      toast({
        variant: "default",
        title: "Success",
        description: "Login successfully",
      });
      router.push("/app/profile");
    }
  };
  return (
    <div className={cn("grid gap-6", className)} {...props}>
      <form className="flex flex-col gap-5" onSubmit={formLogin}>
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
            autoComplete="current-password"
            required
          />
        </div>
        <div className="grid w-full gap-2">
          <ButtonLoading type="submit" isLoading={isLoading} size="lg" className="w-full">
            Sign in
          </ButtonLoading>
        </div>

        <p className="text-ink-2">
          Don&apos;t have an account?{" "}
          <Link href="/auth/signup" className="link">
            Sign up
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

"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type LoginResponse = {
  role: "admin" | "viewer";
  userId: string;
};

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formVisible, setFormVisible] = useState(false);

  const [errors, setErrors] = useState<{ email?: string; password?: string; root?: string }>({});

  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [mfaError, setMfaError] = useState<string | undefined>();
  const mfaInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setFormVisible(true), 20);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (mfaRequired) {
      const t = setTimeout(() => mfaInputRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [mfaRequired]);

  const emailId = useId();
  const passwordId = useId();
  const rememberId = useId();

  function validate(): boolean {
    const newErrors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email";
    }
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Must be at least 6 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});
    setMfaError(undefined);
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErrors((prev) => ({ ...prev, root: data.error ?? "Login failed" }));
        return;
      }
      const data = (await res.json()) as LoginResponse;
      // Placeholder MFA rule: admin users require MFA step
      if (data.role === "admin") {
        setMfaRequired(true);
        return;
      }
      router.push("/");
    } catch {
      setErrors((prev) => ({ ...prev, root: "Network error" }));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGoogleSignIn() {
    // Placeholder handler
    alert("Google sign-in placeholder");
  }

  function handleAppleSignIn() {
    alert("Apple sign-in placeholder");
  }

  function handleXSignIn() {
    alert("X sign-in placeholder");
  }

  function handleForgotPassword(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    alert("Password recovery placeholder");
  }

  function closeMfa() {
    setMfaRequired(false);
    setMfaCode("");
    setMfaError(undefined);
  }

  async function verifyMfa(e: React.FormEvent) {
    e.preventDefault();
    // Placeholder acceptance: 123456
    if (mfaCode.trim() === "123456") {
      closeMfa();
      router.push("/");
      return;
    }
    setMfaError("Invalid code. Try 123456 for demo.");
  }

  return (
    <main className="min-h-[100svh] flex items-center justify-center px-4 py-10 bg-gradient-to-b from-background to-background/70">
      <div
        className={cn(
          "w-full max-w-md transition-all duration-500",
          formVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        )}
      >
        <Card className="shadow-md border-border/60">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 size-12 rounded-full bg-primary/10 grid place-items-center">
              <Image src="/globe.svg" alt="ToDoDoo logo" width={24} height={24} />
            </div>
            <CardTitle className="text-xl">Welcome to ToDoDoo</CardTitle>
            <CardDescription>Sign in to continue</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid gap-3">
              <Button
                type="button"
                variant="outline"
                className="w-full h-10"
                aria-label="Continue with Google"
                onClick={handleGoogleSignIn}
              >
                <GoogleIcon /> Continue with Google
              </Button>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="h-10"
                  aria-label="Continue with Apple"
                  onClick={handleAppleSignIn}
                >
                  <AppleIcon /> Apple
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-10"
                  aria-label="Continue with X"
                  onClick={handleXSignIn}
                >
                  <XIcon /> X
                </Button>
              </div>
            </div>

            <div className="relative flex items-center gap-3 py-2">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">OR</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-2">
                <label htmlFor={emailId} className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id={emailId}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(errors.email) || undefined}
                  aria-describedby={errors.email ? emailId + "-error" : undefined}
                />
                {errors.email ? (
                  <p id={emailId + "-error"} className="text-sm text-destructive">
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-2">
                <label htmlFor={passwordId} className="text-sm font-medium">
                  Password
                </label>
                <div className="relative">
                  <Input
                    id={passwordId}
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={Boolean(errors.password) || undefined}
                    aria-describedby={errors.password ? passwordId + "-error" : undefined}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-pressed={showPassword}
                    className="absolute right-1.5 top-1.5 h-7 px-2"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </Button>
                </div>
                {errors.password ? (
                  <p id={passwordId + "-error"} className="text-sm text-destructive">
                    {errors.password}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <input
                    id={rememberId}
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="size-4 rounded border-input text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  />
                  <label htmlFor={rememberId} className="text-sm select-none">
                    Remember me
                  </label>
                </div>
                <Button
                  type="button"
                  variant="link"
                  className="p-0 h-auto"
                  onClick={handleForgotPassword}
                  aria-label="Forgot password"
                >
                  Forgot password?
                </Button>
              </div>

              {errors.root ? (
                <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 text-destructive px-3 py-2 text-sm">
                  {errors.root}
                </div>
              ) : null}

              <Button
                type="submit"
                className="w-full h-10"
                disabled={isSubmitting}
                aria-disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner /> Signing in...
                  </span>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <a href="#" className="text-primary underline-offset-4 hover:underline">
                Sign up
              </a>
            </p>
          </CardContent>

          <CardFooter />
        </Card>
      </div>

      {/* MFA Modal */}
      {mfaRequired ? (
        <div
          className={cn(
            "fixed inset-0 z-50 grid place-items-center bg-black/40 px-4 transition-opacity duration-300",
            mfaRequired ? "opacity-100" : "opacity-0"
          )}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mfa-title"
        >
          <div className="w-full max-w-sm">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle id="mfa-title">Two-step verification</CardTitle>
                <CardDescription>Enter the 6-digit code from your authenticator app.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={verifyMfa} className="space-y-3">
                  <Input
                    ref={mfaInputRef}
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="123456"
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value.replace(/[^0-9]/g, ""))}
                    aria-invalid={Boolean(mfaError) || undefined}
                    aria-describedby={mfaError ? "mfa-error" : undefined}
                  />
                  {mfaError ? (
                    <p id="mfa-error" className="text-sm text-destructive">
                      {mfaError}
                    </p>
                  ) : null}
                  <div className="flex gap-2 pt-1">
                    <Button type="submit" className="flex-1 h-10">
                      Verify
                    </Button>
                    <Button type="button" variant="outline" className="h-10" onClick={closeMfa}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function Spinner() {
  return (
    <svg
      className="animate-spin"
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" opacity="0.2" />
        <path d="M21 12a9 9 0 0 0-9-9" />
      </g>
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.4-1.6 4-5.5 4c-3.3 0-6-2.7-6-6s2.7-6 6-6c1.8 0 3 .7 3.7 1.3l2.5-2.5C15.9 3.1 14.1 2.3 12 2.3 6.9 2.3 2.7 6.5 2.7 11.6S6.9 20.9 12 20.9c6 0 9.9-4.2 9.9-10.1c0-.7-.1-1.2-.2-1.7z"/>
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <path fill="currentColor" d="M17.6 13.4c0 3.5 3.1 4.7 3.1 4.7s-2.5 7.2-7.2 7.2c-1.9 0-3.4-1.3-5.4-1.3c-2 0-3.9 1.3-5.4 1.3C.7 25.3-1.1 19 1.8 15.2c1.2-1.6 3.1-2.7 5.2-2.7c2 0 3.6 1.3 5.4 1.3c1.7 0 3.2-.9 4.1-2.4c-1.8-1-2.9-3-2.9-5c0-2.9 2.4-5.2 5.4-5.2c.8 0 1.9.2 2.6.7c-.8 2.1-2.9 3.6-5.3 3.7c1.2.1 2.3.7 3 1.6c-.7.9-1.8 1.6-2.7 1.9c.5.7.8 1.5.8 2.4"/>
    </svg>
  );
}

function XIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <path fill="currentColor" d="M17.53 2H20l-7.36 8.4L21.5 22h-6.8l-5.33-6.2L3.23 22H.75l7.88-9L.5 2h6.93l4.81 5.6zM16.36 20h1.89L7.73 4H5.73z"/>
    </svg>
  );
}



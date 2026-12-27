"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Leaf } from "lucide-react";
import { loginApi } from "@/lib/api";
import AuthShell from "@/components/auth/AuthShell";
import AuthBranding from "@/components/auth/AuthBranding";
import AuthField from "@/components/auth/AuthField";
import AuthButton from "@/components/auth/AuthButton";
import { Alert } from "@/components/ui/alert";

const DEMO_CREDENTIALS = {
  email: "demo@healthtrack.local",
  password: "HealthTrackDemo2026!",
};

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const signInWith = async (emailVal: string, passwordVal: string) => {
    setLoading(true);
    setError("");
    try {
      await loginApi(emailVal, passwordVal);
      router.push("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await signInWith(email, password);
  };

  return (
    <AuthShell
      branding={
        <AuthBranding
          headline="Your health, in clear numbers."
          description="Track meals, water, weight, and activity — all in one premium wellness platform."
          benefits={[
            "Secure data encryption",
            "Personalized nutrition targets",
            "Daily insights that fit your life",
          ]}
        />
      }
      mobileBrand={
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-blue text-white">
            <Leaf size={15} strokeWidth={2.4} />
          </div>
          <span className="font-serif text-lg font-semibold tracking-tight text-text-deep">
            HealthTrack
          </span>
        </div>
      }
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-text-deep">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-text-muted">
            Sign in to continue your health journey.
          </p>
        </div>

        {error && (
          <Alert variant="destructive">{error}</Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <AuthField
            id="login-email"
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="you@example.com"
            autoComplete="email"
            required
            icon={<Mail size={17} />}
            error={
              email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
                ? "Enter a valid email address."
                : undefined
            }
          />

          <AuthField
            id="login-password"
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            icon={<Lock size={17} />}
            passwordToggle
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword((v) => !v)}
          />

          <AuthButton type="submit" loading={loading} loadingText="Signing in…">
            Sign in
          </AuthButton>

          <button
            type="button"
            onClick={() => signInWith(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password)}
            disabled={loading}
            className="w-full rounded-xl border border-border bg-input px-4 py-3 text-sm font-semibold text-text-deep transition-colors hover:bg-section disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in with default account"}
          </button>
        </form>

        <p className="text-center text-sm text-text-muted">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-brand-blue underline-offset-4 transition-colors hover:text-brand-blue-dark hover:underline"
          >
            Create your account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Leaf } from "lucide-react";
import { loginApi } from "@/lib/api";
import AuthBrandPanel from "@/components/auth/AuthBrandPanel";
import AuthFormPanel from "@/components/auth/AuthFormPanel";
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
    <main className="relative min-h-screen overflow-hidden text-text-deep">

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          background: `
      radial-gradient(
        ellipse 75% 90% at 5% 45%,
        color-mix(in srgb, var(--auth-navy) 85%, transparent) 0%,
        transparent 75%
      ),
      radial-gradient(
        ellipse 65% 85% at 38% 35%,
        color-mix(in srgb, var(--auth-blue) 65%, transparent) 0%,
        transparent 80%
      ),
      radial-gradient(
        ellipse 55% 65% at 68% 55%,
        color-mix(in srgb, var(--auth-cyan) 22%, transparent) 0%,
        transparent 85%
      ),
      linear-gradient(
        112deg,
        var(--auth-navy) 0%,
        var(--auth-blue) 40%,
        #277fcf 57%,
        #9bdde5 75%,
        var(--auth-pale) 88%,
        var(--auth-surface) 100%
      )
    `,
          backgroundBlendMode: "normal",
        }}
      />

      <div className="relative z-10 grid min-h-screen grid-cols-1 lg:grid-cols-[44%_56%]">
        <AuthBrandPanel
          variant="login"
          headline="Your health, in clear numbers."
          description="Track meals, water, weight, and activity — all in one premium wellness platform."
          benefits={[
            "Secure data encryption",
            "Personalized nutrition targets",
            "Daily insights that fit your life",
          ]}
        />

        <AuthFormPanel
          badge="Welcome back"
          title="Sign in to continue"
          subtitle="Pick up where your health journey left off."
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
          footer={
            <>
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-brand-blue underline-offset-4 transition-colors hover:text-brand-blue-dark hover:underline"
              >
                Create your account
              </Link>
            </>
          }
        >
          {error && <Alert variant="destructive">{error}</Alert>}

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
        </AuthFormPanel>
      </div>
    </main>
  );
}
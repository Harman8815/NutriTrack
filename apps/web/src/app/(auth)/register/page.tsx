"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Leaf } from "lucide-react";
import { registerApi } from "@/lib/api";
import AuthBrandPanel from "@/components/auth/AuthBrandPanel";
import AuthFormPanel from "@/components/auth/AuthFormPanel";
import AuthField from "@/components/auth/AuthField";
import AuthButton from "@/components/auth/AuthButton";
import { Alert } from "@/components/ui/alert";

export default function Register() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const [firstName, ...rest] = fullName.trim().split(/\s+/);
      await registerApi({
        username: email,
        email,
        password,
        first_name: firstName ?? "",
        last_name: rest.join(" ") ?? "",
      });
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError((err as Error).message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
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
          variant="register"
          headline="Build healthier habits, together."
          description="Start managing your health in one place — from meals to movement."
          benefits={[
            "Free to start, forever",
            "Personalized nutrition targets",
            "A dashboard that makes progress visible",
          ]}
        />

        <AuthFormPanel
          badge="Create your account"
          title="Get started today"
          subtitle="Start managing your health in one place."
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
              Already registered?
              <Link
                href="/login"
                className="font-semibold text-brand-blue underline-offset-4 transition-colors hover:text-brand-blue-dark hover:underline"
              >
                Sign in
              </Link>
            </>
          }
        >
          {error && <Alert variant="destructive">{error}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <AuthField
              id="register-name"
              label="Full name"
              type="text"
              value={fullName}
              onChange={setFullName}
              placeholder="Your name"
              autoComplete="name"
              required
            />

            <AuthField
              id="register-email"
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
              id="register-password"
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              required
              minLength={8}
              icon={<Lock size={17} />}
              passwordToggle
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword((v) => !v)}
            />

            <AuthButton type="submit" loading={loading} loadingText="Creating account…">
              Create account
            </AuthButton>
          </form>
        </AuthFormPanel>
      </div>
    </main>
  );
}
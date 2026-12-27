"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { loginApi } from "@/lib/api";
import { Alert } from "@/components/ui/alert";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Leaf,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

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

  const signInWithDefaultAccount = () => {
    signInWith(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);
  };

  return (
    <main className="min-h-screen bg-background text-text-deep">
      <div className="flex min-h-screen flex-col">
        {/* Sidebar branding */}
        <div className="hidden lg:flex flex-col items-center justify-center w-1/3 bg-brand-blue px-12 py-20">
          <div className="flex items-center gap-2 mb-8">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-brand-blue">
              <Leaf size={16} />
            </div>
            <span className="font-serif text-xl font-semibold tracking-tight text-white">
              HealthTrack
            </span>
          </div>
          <div className="text-center text-white/80 max-w-lg">
            <h1 className="font-serif text-3xl font-bold leading-tight mb-4">
              Your Health,{" "}
              <span className="text-brand-blue-soft">in Clear Numbers.</span>
            </h1>
            <p className="text-lg leading-relaxed">
              Track meals, water, weight, and activity — all in one premium
              wellness platform.
            </p>
          </div>
          <div className="mt-auto space-y-4 text-white/70">
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-brand-blue-soft" />
              <span className="text-sm">Secure data encryption</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-brand-blue-soft" />
              <span className="text-sm">Personalized nutrition targets</span>
            </div>
          </div>
        </div>

        {/* Sign-in card */}
        <div className="lg:w-2/3 flex flex-col justify-center p-8 sm:p-12 lg:p-20">
          <Reveal>
            <div className="max-w-md mx-auto">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-blue text-white">
                  <Leaf size={14} />
                </div>
                <span className="font-serif text-lg font-semibold tracking-tight text-text-deep">
                  Welcome back
                </span>
              </div>
              <p className="mt-1 text-sm text-text-muted">
                Sign in to continue your health journey.
              </p>

              {error && (
                <div className="mt-4 rounded-xl border border-error-soft bg-error-soft px-4 py-3 text-sm text-text-deep">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-deep">
                    Email
                  </label>
                  <div className="relative mt-1.5">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" />
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                      className="w-full rounded-xl border border-border bg-input pl-10 pr-4 py-3 text-sm text-text-deep outline-none transition-colors placeholder:text-text-light focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-medium text-text-deep">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-xs font-medium text-brand-blue hover:text-brand-blue-dark transition-colors"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                  <div className="relative mt-1.5">
                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      className="w-full rounded-xl border border-border bg-input pl-10 pr-4 py-3 text-sm text-text-deep outline-none transition-colors placeholder:text-text-light focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-brand-blue px-4 py-3 text-sm font-semibold text-text-inverse transition-colors hover:bg-brand-blue-dark disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Signing in…" : "Sign in"}
                </button>

                <button
                  type="button"
                  onClick={signInWithDefaultAccount}
                  disabled={loading}
                  className="mt-3 w-full rounded-xl border border-border bg-input px-4 py-3 text-sm font-semibold text-text-deep transition-colors hover:bg-section disabled:opacity-50"
                >
                  {loading ? "Signing in…" : "Sign in with default account"}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-text-muted">
                Don&apos;t have an account?{" "}
                <Link href="/register" className="font-medium text-brand-blue hover:text-brand-blue-dark transition-colors">
                  Create your account
                </Link>
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </main>
  );
}

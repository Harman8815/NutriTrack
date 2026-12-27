"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { registerApi } from "@/lib/api";
import { Alert } from "@/components/ui/alert";
import { Mail, Lock, Leaf, ArrowRight, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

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
    } catch (err: any) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-text-deep">
      <div className="flex min-h-screen flex-col">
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
              Build Healthier{" "}
              <span className="text-brand-blue-soft">Habits, Together.</span>
            </h1>
            <p className="text-lg leading-relaxed">
              Start managing your health in one place — from meals to movement.
            </p>
          </div>
          <div className="mt-auto space-y-4 text-white/70">
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-brand-blue-soft" />
              <span className="text-sm">Free to start, forever</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-brand-blue-soft" />
              <span className="text-sm">Personalized nutrition targets</span>
            </div>
          </div>
        </div>

        <div className="lg:w-2/3 flex flex-col justify-center p-8 sm:p-12 lg:p-20">
          <Reveal>
            <div className="max-w-md mx-auto">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-blue text-white">
                  <Leaf size={14} />
                </div>
                <span className="font-serif text-lg font-semibold tracking-tight text-text-deep">
                  Create your account
                </span>
              </div>
              <p className="mt-1 text-sm text-text-muted">
                Start managing your health in one place.
              </p>

              {error && (
                <div className="mt-4 rounded-xl border border-error-soft bg-error-soft px-4 py-3 text-sm text-text-deep">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-deep">
                    Full Name
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      disabled={loading}
                      className="w-full rounded-xl border border-border bg-input pl-4 pr-4 py-3 text-sm text-text-deep outline-none transition-colors placeholder:text-text-light focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                    />
                  </div>
                </div>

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
                      minLength={8}
                      placeholder="Minimum 8 characters"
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
                  {loading ? "Creating account…" : "Create account"}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-text-muted">
                Already registered?{" "}
                <Link href="/login" className="font-medium text-brand-blue hover:text-brand-blue-dark transition-colors">
                  Sign in
                </Link>
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </main>
  );
}

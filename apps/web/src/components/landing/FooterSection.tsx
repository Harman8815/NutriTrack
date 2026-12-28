"use client";
import { useState } from "react";
import Link from "next/link";
import { Leaf, Heart, CheckCircle2 } from "lucide-react";
export function FooterSection() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };
  return (
    <footer
      id="contact"
      className="border-t border-slate-200/80 bg-white/70 backdrop-blur-md pt-14 pb-8"
    >
      {" "}
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-16">
        {" "}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 pb-12 border-b border-slate-200/80">
          {" "}
          {/* Brand Column */}{" "}
          <div className="lg:col-span-4 space-y-4">
            {" "}
            <Link href="/" className="flex items-center gap-2.5">
              {" "}
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                {" "}
                <Leaf size={18} />{" "}
              </div>{" "}
              <span className="font-serif text-xl font-semibold text-slate-900">
                {" "}
                HealthTrack{" "}
              </span>{" "}
            </Link>{" "}
            <p className="text-sm text-slate-600 max-w-xs">
              {" "}
              Live Healthy. Live Better. Calm, intentional nutrition and
              activity tracking for everyday life.{" "}
            </p>{" "}
          </div>{" "}
          {/* Product */}{" "}
          <div className="lg:col-span-2 space-y-3">
            {" "}
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              {" "}
              Product{" "}
            </h3>{" "}
            <ul className="space-y-2.5 text-sm text-slate-600">
              {" "}
              <li>
                {" "}
                <a
                  href="#features"
                  className="hover:text-blue-600 transition-colors"
                >
                  {" "}
                  Features{" "}
                </a>{" "}
              </li>{" "}
              <li>
                {" "}
                <a
                  href="#about"
                  className="hover:text-blue-600 transition-colors"
                >
                  {" "}
                  Dashboard{" "}
                </a>{" "}
              </li>{" "}
              <li>
                {" "}
                <Link
                  href="/register"
                  className="hover:text-blue-600 transition-colors"
                >
                  {" "}
                  Get Started{" "}
                </Link>{" "}
              </li>{" "}
            </ul>{" "}
          </div>{" "}
          {/* Resources */}{" "}
          <div className="lg:col-span-2 space-y-3">
            {" "}
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              {" "}
              Resources{" "}
            </h3>{" "}
            <ul className="space-y-2.5 text-sm text-slate-600">
              {" "}
              <li>
                {" "}
                <a
                  href="#testimonials"
                  className="hover:text-blue-600 transition-colors"
                >
                  {" "}
                  Community{" "}
                </a>{" "}
              </li>{" "}
              <li>
                {" "}
                <Link
                  href="/login"
                  className="hover:text-blue-600 transition-colors"
                >
                  {" "}
                  Sign In{" "}
                </Link>{" "}
              </li>{" "}
              <li>
                {" "}
                <a
                  href="#contact"
                  className="hover:text-blue-600 transition-colors"
                >
                  {" "}
                  Support{" "}
                </a>{" "}
              </li>{" "}
            </ul>{" "}
          </div>{" "}
          {/* Newsletter */}{" "}
          <div className="lg:col-span-4 space-y-3">
            {" "}
            <h3 className="text-sm font-semibold text-slate-900">
              {" "}
              Stay Updated{" "}
            </h3>{" "}
            <p className="text-sm text-slate-600">
              {" "}
              Get the latest nutrition tips and product updates.{" "}
            </p>{" "}
            {subscribed ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
                {" "}
                <CheckCircle2 size={16} />{" "}
                <span>Thanks for subscribing!</span>{" "}
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                {" "}
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email address"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />{" "}
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
                >
                  {" "}
                  Subscribe{" "}
                </button>{" "}
              </form>
            )}{" "}
          </div>{" "}
        </div>{" "}
        {/* Bottom Bar */}{" "}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 text-xs text-slate-500 sm:flex-row">
          {" "}
          <p>
            &copy; {new Date().getFullYear()} HealthTrack. All rights reserved.
          </p>{" "}
          <p className="flex items-center gap-1">
            {" "}
            Made with{" "}
            <Heart size={12} className="fill-rose-500 text-rose-500" /> for a
            healthier tomorrow{" "}
          </p>{" "}
        </div>{" "}
      </div>{" "}
    </footer>
  );
}

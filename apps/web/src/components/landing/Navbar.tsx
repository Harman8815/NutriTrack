"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Leaf, ArrowRight, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "About", href: "#about" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Contact", href: "#contact" },
];
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${scrolled ? "bg-white/80 backdrop-blur-xl border-b border-slate-200/70 shadow-sm" : "bg-transparent"}`}
    >
      {" "}
      <div className="mx-auto flex h-18 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
        {" "}
        {/* Brand */}{" "}
        <Link href="/" className="flex items-center gap-2.5 group">
          {" "}
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-md shadow-blue-600/25 transition-transform group-hover:scale-105">
            {" "}
            <Leaf size={18} />{" "}
          </div>{" "}
          <span className="font-serif text-xl font-semibold tracking-tight text-slate-900">
            {" "}
            HealthTrack{" "}
          </span>{" "}
        </Link>{" "}
        {/* Desktop Nav */}{" "}
        <nav className="hidden md:flex items-center gap-8">
          {" "}
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              {" "}
              {item.label}{" "}
            </a>
          ))}{" "}
        </nav>{" "}
        {/* Desktop CTA */}{" "}
        <div className="hidden md:flex items-center gap-3">
          {" "}
          <Link
            href="/login"
            className="text-sm font-medium text-slate-700 hover:text-blue-600 px-3 py-2 transition-colors"
          >
            {" "}
            Sign in{" "}
          </Link>{" "}
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 hover:shadow-lg hover:shadow-blue-600/30 hover:brightness-105 transition-all"
          >
            {" "}
            Get Started <ArrowRight size={15} />{" "}
          </Link>{" "}
        </div>{" "}
        {/* Mobile Menu Button */}{" "}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="md:hidden inline-flex items-center justify-center rounded-xl p-2 text-slate-700 hover:bg-slate-100 transition-colors"
        >
          {" "}
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}{" "}
        </button>{" "}
      </div>{" "}
      {/* Mobile Drawer */}{" "}
      <AnimatePresence>
        {" "}
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden bg-white/95 backdrop-blur-xl border-b border-slate-200"
          >
            {" "}
            <div className="flex flex-col gap-3 px-4 py-5">
              {" "}
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                >
                  {" "}
                  {item.label}{" "}
                </a>
              ))}{" "}
              <div className="mt-2 flex flex-col gap-2 pt-3 border-t border-slate-100">
                {" "}
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {" "}
                  Sign in{" "}
                </Link>{" "}
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
                >
                  {" "}
                  Get Started <ArrowRight size={15} />{" "}
                </Link>{" "}
              </div>{" "}
            </div>{" "}
          </motion.div>
        )}{" "}
      </AnimatePresence>{" "}
    </header>
  );
}

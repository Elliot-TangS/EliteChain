"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";
import { Sun, Moon } from "lucide-react";

interface TopNavProps {
  variant?: "auto" | "light";
}

export default function TopNav({ variant = "auto" }: TopNavProps) {
  const { isLoaded, userId } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("landing-theme");
    if (saved) setDarkMode(saved === "dark");
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-landing-theme", darkMode ? "dark" : "light");
    localStorage.setItem("landing-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    if (variant === "light") return;
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [variant]);

  const isLight = !darkMode || variant === "light" || scrolled;

  return (
    <nav
      className={`w-full flex items-center justify-between px-6 py-4 md:px-12 fixed top-0 left-0 z-50 transition-all duration-500 ${
        isLight
          ? "bg-white/85 backdrop-blur-2xl border-b border-black/[0.04] shadow-sm shadow-black/[0.02]"
          : "bg-transparent"
      }`}
    >
      <Link href="/" className="flex items-center gap-2">
        <Image
          src="/logo.png"
          alt="EliteChain"
          width={140}
          height={131}
          className={`h-9 w-auto transition-all duration-300 ${isLight ? "" : "brightness-0 invert"}`}
          priority
        />
      </Link>

      <div className="flex items-center gap-4">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`p-2 rounded-full transition-all duration-300 cursor-pointer ${
            isLight
              ? "text-[#86868B] hover:text-[#1D1D1F] hover:bg-black/5"
              : "text-white/60 hover:text-white hover:bg-white/10"
          }`}
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
        </button>
        {isLoaded && userId ? (
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className={`text-sm font-medium transition-colors ${
                isLight ? "text-[#86868B] hover:text-[#1D1D1F]" : "text-white/60 hover:text-white"
              }`}
            >
              Dashboard
            </Link>
            <UserButton />
          </div>
        ) : (
          isLoaded && (
            <SignInButton mode="modal">
              <button
                className={`text-sm font-medium px-5 py-2 rounded-full transition-all ${
                  isLight
                    ? "bg-[#1D1D1F] text-white hover:opacity-85"
                    : "bg-white text-[#0A0A0B] hover:bg-white/90"
                }`}
              >
                Log In
              </button>
            </SignInButton>
          )
        )}
      </div>
    </nav>
  );
}

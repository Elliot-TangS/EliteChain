"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { UserButton, useAuth } from "@clerk/nextjs";

export default function AppNavbar() {
  const { isLoaded, userId } = useAuth();

  return (
    <nav className="w-full flex items-center justify-between px-6 py-3 md:px-12 sticky top-0 z-50 backdrop-blur-xl border-b" style={{ background: "color-mix(in srgb, var(--a-bg-card) 80%, transparent)", borderColor: "var(--a-border)" }}>
      <Link href="/" className="flex items-center gap-2">
        <Image
          src="/logo.png"
          alt="EliteChain"
          width={140}
          height={131}
          className="h-8 w-auto"
          style={{ filter: "var(--a-logo-filter)" }}
          priority
        />
      </Link>

      <div className="flex items-center gap-4">
        {isLoaded && userId && (
          <>
            <Link
              href="/dashboard"
              className="text-sm font-medium transition-colors"
              style={{ color: "var(--a-text2)" }}
            >
              Dashboard
            </Link>
            <UserButton />
          </>
        )}
        {isLoaded && !userId && (
          <Link
            href="/"
            className="text-sm font-medium transition-colors"
            style={{ color: "var(--a-text2)" }}
          >
            Home
          </Link>
        )}
      </div>
    </nav>
  );
}

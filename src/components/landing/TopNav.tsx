"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";

export default function TopNav() {
  const { isLoaded, userId } = useAuth();

  return (
    <nav className="w-full flex items-center justify-between px-6 py-4 md:px-12 fixed top-0 left-0 bg-transparent z-50">
      <Link href="/" className="flex items-center gap-2">
        <Image src="/logo.png" alt="EliteChain" width={140} height={131} className="h-9 w-auto" priority />
      </Link>

      <div className="flex items-center gap-4">
        {isLoaded && userId ? (
          <div className="flex items-center gap-4">
             <Link href="/upload" className="text-sm font-semibold text-gray-700 hover:text-brand-coral-600 transition-colors">
               Dashboard
             </Link>
             <Link href="/settings" className="text-sm font-semibold text-gray-700 hover:text-brand-coral-600 transition-colors">
               Settings
             </Link>
             <UserButton />
          </div>
        ) : (
          isLoaded && (
            <SignInButton mode="modal">
              <button className="text-sm font-bold bg-white text-gray-800 px-5 py-2 rounded-full border border-gray-200 shadow-sm hover:border-gray-300 hover:bg-gray-50 transition-all">
                Log In
              </button>
            </SignInButton>
          )
        )}
      </div>
    </nav>
  );
}

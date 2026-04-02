"use client";

import { type ReactNode } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { AuthProvider } from "@/context/AuthContext";
import { AuthModalProvider } from "@/context/AuthModalContext";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <AuthModalProvider>
        {/* min-h-dvh + flex: main fills space below navbar (avoids navbar + min-h-screen overflow) */}
        <div className="flex min-h-dvh flex-col">
          <Navbar />
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        </div>
      </AuthModalProvider>
    </AuthProvider>
  );
}

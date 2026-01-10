import React from "react";
import { TopNav } from "@/components/TopNav";
import { Footer } from "@/components/Footer";

export function AppShell({
  children,
  backHref,
  navRight,
}: {
  children: React.ReactNode;
  backHref?: string;
  navRight?: React.ReactNode;
}) {
  return (
    <div className="grain min-h-screen flex flex-col">
      <TopNav backHref={backHref} right={navRight} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

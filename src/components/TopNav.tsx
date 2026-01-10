import Link from "next/link";
import type { ReactNode } from "react";
import { HaricodeLogo } from "@/components/Brand/HaricodeLogo";

export function TopNav({ backHref, right }: { backHref?: string; right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-black/20 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href={backHref ?? "/"} className="hover:opacity-90 transition">
          <HaricodeLogo />
        </Link>

        {right ? <div className="flex items-center gap-3">{right}</div> : null}
      </div>
    </header>
  );
}

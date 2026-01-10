import React from "react";
import { HaricodeMark } from "./HaricodeMark";

export function HaricodeLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <HaricodeMark className="h-8 w-8 drop-shadow" />
      {!compact && (
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-wide">HARICODE</div>
          <div className="text-xs text-white/60">Herramientas digitales a la medida</div>
        </div>
      )}
    </div>
  );
}

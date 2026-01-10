import React from "react";

export function HaricodeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <path
        d="M18 12h16a6 6 0 0 1 6 6v6H24a6 6 0 0 0-6 6v16H12V18a6 6 0 0 1 6-6Z"
        fill="rgb(var(--accent))"
        opacity="0.95"
      />
      <path
        d="M34 24h16v22a6 6 0 0 1-6 6H28V36a12 12 0 0 1 6-12Z"
        fill="rgb(var(--accent2))"
        opacity="0.85"
      />
      <circle cx="40" cy="24" r="8" fill="white" opacity="0.9" />
    </svg>
  );
}

import "@/app/globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Haricode | Proyectos",
  description: "Portal privado de proyectos por cliente (Notion)."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

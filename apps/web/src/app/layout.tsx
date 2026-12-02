import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Member Hub — Eventos",
  description: "Eventos da comunidade Enjoy.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
      </body>
    </html>
  );
}

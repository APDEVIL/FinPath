import type { ReactNode } from "react";
import { Providers } from "./providers";
import "./globals.css";
export const metadata = { title: "Pause" };
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;700&display=swap" /></head>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}

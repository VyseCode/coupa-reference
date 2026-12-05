import type { Metadata } from "next";
import "./globals.css";
import "./workspace.css";
import "./views.css";

export const metadata: Metadata = {
  title: "Coupa Spend Workspace — Reference",
  description:
    "A fictional, local procurement and spend management reference app.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

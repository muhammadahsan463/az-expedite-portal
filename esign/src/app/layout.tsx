import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AZ Expedite — E-Signature Agreements",
  description:
    "Secure online e-signature system for AZ Expedite LLC Non-Binding Service Agreements.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

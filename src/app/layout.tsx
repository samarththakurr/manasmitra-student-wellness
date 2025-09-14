import type { Metadata } from "next";
import "./globals.css";
import VisualEditsMessenger from "../visual-edits/VisualEditsMessenger";
import ErrorReporter from "@/components/ErrorReporter";
import Script from "next/script";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "Manasmitra – AI Mental Health Companion for Students",
  description:
    "Empathetic, AI-driven mental wellness platform for students with onboarding, resources, passive monitoring, AI fusion insights, counseling, and institutional dashboards.",
  icons: [
    { url: "/favicon-16x16.png", sizes: "16x16" },
    { url: "/favicon-32x32.png", sizes: "32x32" },
  ],
};


export default function RootLayout({
  children


}: Readonly<{children: React.ReactNode;}>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@100;200;300;400;500;600;700;800;900&display=swap" />        <style>{`
        :root {
          --font-montserrat: 'Montserrat', sans-serif;
        }
      `}</style>
      </head>
      <body className="antialiased min-h-dvh !opacity-100">
        <ErrorReporter />
        <Script
          src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/scripts//route-messenger.js"
          strategy="afterInteractive"
          data-target-origin="*"
          data-message-type="ROUTE_CHANGE"
          data-include-search-params="true"
          data-only-in-iframe="true"
          data-debug="true"
          data-custom-data='{"appName": "YourApp", "version": "1.0.0", "greeting": "hi"}' />

        <Toaster richColors closeButton position="top-right" />
        {children}
        <VisualEditsMessenger />
      </body>
    </html>);

}
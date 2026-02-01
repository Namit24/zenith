import type { Metadata } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { BackgroundInboxMonitor } from "@/components/BackgroundInboxMonitor";
import { VoiceProvider } from "@/components/VoiceContext";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-display",
});

const instrumentSerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "Catalyst — Autonomous Outbound",
  description: "AI-powered prospect discovery and outreach",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} ${instrumentSerif.variable}`}>
      <body className="font-display antialiased">
        <VoiceProvider>
          {children}
          <Toaster />
          <BackgroundInboxMonitor />
        </VoiceProvider>
      </body>
    </html>
  );
}

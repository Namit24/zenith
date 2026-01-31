import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { BackgroundInboxMonitor } from "@/components/BackgroundInboxMonitor";
import { VoiceProvider } from "@/components/VoiceContext";
import { FloatingMuteButton } from "@/components/FloatingMuteButton";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Zenith Catalyst - Outbound Platform",
  description: "AI-powered prospect discovery and outreach",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <VoiceProvider>
          {children}
          <Toaster />
          <BackgroundInboxMonitor />
          <FloatingMuteButton />
        </VoiceProvider>
      </body>
    </html>
  );
}

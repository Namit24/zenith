import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Zenith Catalyst - AI SDR Agent",
    description: "Autonomous AI agent for outbound sales automation",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
